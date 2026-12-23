#include "Painter.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
#include <utility>

namespace dw_ui_modern {
namespace {

constexpr auto Page = static_cast<float>(Atlas::PageSize);

Colour colourOf(const float (&colour)[4]) {
  return {colour[0], colour[1], colour[2], colour[3]};
}

Box boxOf(const float (&rect)[4]) {
  return {rect[0], rect[1], rect[0] + rect[2], rect[1] + rect[3]};
}

// On whole pixels, and never thinner than one.
Box snapped(const Box& box) {
  const float left = std::round(box.left);
  const float top = std::round(box.top);
  return {left, top, std::max(left + 1.0F, std::round(box.right)),
          std::max(top + 1.0F, std::round(box.bottom))};
}

struct Stretch {
  float from;
  float to;
  float uvFrom;
  float uvTo;
};

// One axis of a nine-part box in texels of a corner: the corner, the middle that holds its last
// texel, the corner back.
std::array<Stretch, 3> stretches(float from, float to, float corner) {
  const float half = std::ceil((to - from) / 2.0F);
  const float near = std::min(corner, half);
  const float far = std::min(corner, to - from - near);
  const float hold = near - 0.5F;
  return {{{from, from + near, 0.0F, near},
           {from + near, to - far, hold, hold},
           {to - far, to, far, 0.0F}}};
}

// One axis of a piece of a picture `size` texels long. The game smooths across the edges of a
// piece, so the half texel at each of them repeats its middle instead of mixing with the
// neighbour's.
std::array<Stretch, 3> insidePiece(float from, float to, float first, float last, float size) {
  constexpr float Half = 0.5F;
  const float perTexel = (to - from) / (last - first);
  const float edge = last - first > 1.0F && perTexel > 1.0F ? Half : 0.0F;
  const float start = (first + edge) / size;
  const float end = (last - edge) / size;
  const float strip = edge * perTexel;
  return {{{from, from + strip, start, start},
           {from + strip, to - strip, start, end},
           {to - strip, to, end, end}}};
}

enum Side : std::uint8_t { Top, Right, Bottom, Left };

// Texels a side from which a piece of a sheet stands far enough from its neighbours to be averaged.
constexpr float LargePiece = 140.0F;

// A picture shown as one or in large pieces; the small ones of a sheet would run into their
// neighbours when it is made smaller.
bool isPicture(const OrionImageUpload& image, std::span<const OrionDrawItem> items) {
  const float half = static_cast<float>(image.width) * static_cast<float>(image.height) / 2.0F;
  return std::ranges::any_of(items, [&](const OrionDrawItem& item) {
    const float width = item.source[2];
    const float height = item.source[3];
    return item.kind == ORION_DRAW_KIND_IMAGE && item.image == image.id && !item.pixelated &&
           (width * height >= half || std::min(width, height) >= LargePiece);
  });
}

dwe_ui_tex textureOf(const dwe_ui_host& host, const OrionImageUpload& image, bool shrinks) {
  const dwe_ui_host_gfx& gfx = *host.gfx;
  const bool can = gfx.size > offsetof(dwe_ui_host_gfx, texture_create_mipmapped) &&
                   gfx.texture_create_mipmapped != nullptr;
  const auto create = shrinks && can ? gfx.texture_create_mipmapped : gfx.texture_create;
  return create(host.user, image.width, image.height, image.rgba);
}

} // namespace

Painter::~Painter() {
  for (const auto& [id, picture] : images_) {
    host_->gfx->texture_destroy(host_->user, picture.texture);
  }
}

void Painter::addGlyphs(std::span<const OrionGlyphUpload> glyphs) {
  for (const OrionGlyphUpload& glyph : glyphs) {
    atlas_.addGlyph(glyph);
  }
}

void Painter::addImages(std::span<const OrionImageUpload> images,
                        std::span<const OrionDrawItem> items) {
  for (const OrionImageUpload& image : images) {
    auto& [texture, width, height] = images_[image.id];
    if (texture != 0) {
      host_->gfx->texture_destroy(host_->user, texture);
    }
    texture = textureOf(*host_, image, isPicture(image, items));
    width = static_cast<float>(image.width);
    height = static_cast<float>(image.height);
  }
}

void Painter::setLentImage(std::uint32_t image, std::string_view name) {
  lent_[image] = {.name = std::string{name}};
}

bool Painter::takeLent() {
  bool changed = false;
  for (auto& [image, lent] : lent_) {
    dwe_ui_borrowed_texture found{};
    host_->gfx->texture_named(host_->user, lent.name.data(),
                              static_cast<std::uint32_t>(lent.name.size()), &found);
    changed = std::exchange(lent.texture, found.texture) != found.texture || changed;
  }
  return changed;
}

// The corner is mirrored for the other three; `mask` gives the one of a row and a column.
void Painter::nineParts(const Box& box, float size, const Colour& colour, const Box& clip,
                        bool middle, const std::function<Slot(bool, bool)>& mask) {
  const auto across = stretches(box.left, box.right, size);
  const auto down = stretches(box.top, box.bottom, size);
  for (std::size_t row = 0; row < down.size(); ++row) {
    for (std::size_t column = 0; column < across.size(); ++column) {
      if (row == 1 && column == 1 && !middle) {
        continue;
      }
      const Slot slot = mask(row == 2, column == 2);
      const auto x = static_cast<float>(slot.x);
      const auto y = static_cast<float>(slot.y);
      mesh_.usePage(slot.page);
      mesh_.quad({across[column].from, down[row].from, across[column].to, down[row].to},
                 {(x + across[column].uvFrom) / Page, (y + down[row].uvFrom) / Page,
                  (x + across[column].uvTo) / Page, (y + down[row].uvTo) / Page},
                 colour, clip);
    }
  }
}

void Painter::rectangle(const OrionDrawItem& item, const Box& clip) {
  const Box box = item.turned ? boxOf(item.rect) : snapped(boxOf(item.rect));
  const float radius =
      std::min({item.radius, (box.right - box.left) / 2.0F, (box.bottom - box.top) / 2.0F});
  const Colour fill = colourOf(item.color);
  const auto& widths = item.border_widths;
  const float border = *std::ranges::max_element(widths);
  if (radius <= 0.0F) {
    const Slot solid = atlas_.solid();
    const float x = (static_cast<float>(solid.x) + 1.5F) / Page;
    const float y = (static_cast<float>(solid.y) + 1.5F) / Page;
    mesh_.usePage(solid.page);
    mesh_.quad(box, {x, y, x, y}, fill, clip);
  }
  const auto size = std::min(static_cast<std::uint32_t>(std::ceil(std::max(radius, border))) + 2U,
                             (Atlas::PageSize / 2) - 2);
  if (radius > 0.0F && fill[3] > 0.0F) {
    const Slot mask = atlas_.cornerFill({.radius = radius, .size = size});
    nineParts(box, static_cast<float>(size), fill, clip, true,
              [&mask](bool, bool) { return mask; });
  }
  if (border <= 0.0F) {
    return;
  }
  const auto draws = [&item](Side side) { return ((item.border_sides >> side) & 1U) != 0; };
  nineParts(box, static_cast<float>(size), colourOf(item.border_color), clip, false,
            [&](bool bottom, bool right) {
              const Side level = bottom ? Bottom : Top;
              const Side upright = right ? Right : Left;
              return atlas_.cornerBorder({.radius = radius,
                                          .upright = widths[upright],
                                          .level = widths[level],
                                          .drawsUpright = draws(upright),
                                          .drawsLevel = draws(level),
                                          .size = size});
            });
}

void Painter::glyph(const OrionDrawItem& item, const Box& clip) {
  const Slot* slot = atlas_.glyph(item.glyph);
  if (slot == nullptr) {
    return;
  }
  const float left = item.turned ? item.rect[0] : std::round(item.rect[0]);
  const float top = item.turned ? item.rect[1] : std::round(item.rect[1]);
  mesh_.usePage(slot->page);
  mesh_.quad(
      {left, top, left + static_cast<float>(slot->width), top + static_cast<float>(slot->height)},
      {static_cast<float>(slot->x) / Page, static_cast<float>(slot->y) / Page,
       static_cast<float>(slot->x + slot->width) / Page,
       static_cast<float>(slot->y + slot->height) / Page},
      colourOf(item.color), clip);
}

void Painter::image(const OrionDrawItem& item, const Box& clip, float unit) {
  if (item.image == mapImage_) {
    map_.draw(mesh_, atlas_, boxOf(item.rect), unit, item.color[3]);
    return;
  }
  if (const auto lent = lent_.find(item.image); lent != lent_.end()) {
    if (lent->second.texture != 0) {
      mesh_.useTexture(lent->second.texture);
      mesh_.quad(boxOf(item.rect), {0.0F, 0.0F, 1.0F, 1.0F}, colourOf(item.color), clip);
    }
    return;
  }
  const auto found = images_.find(item.image);
  if (found == images_.end() || found->second.texture == 0) {
    return;
  }
  const auto& [texture, width, height] = found->second;
  const Box piece = boxOf(item.source);
  const Box box = item.turned ? boxOf(item.rect) : snapped(boxOf(item.rect));
  mesh_.useTexture(texture, item.pixelated);
  for (const Stretch& down : insidePiece(box.top, box.bottom, piece.top, piece.bottom, height)) {
    for (const Stretch& across : insidePiece(box.left, box.right, piece.left, piece.right, width)) {
      mesh_.quad({across.from, down.from, across.to, down.to},
                 {across.uvFrom, down.uvFrom, across.uvTo, down.uvTo}, colourOf(item.color), clip);
    }
  }
}

void Painter::paint(std::span<const OrionDrawItem> items, float unit) {
  mesh_.clear();
  for (const OrionDrawItem& item : items) {
    const Box clip = boxOf(item.clip);
    mesh_.setTurn(item.turned ? std::optional{Turn{.matrix = std::to_array(item.matrix),
                                                   .seen = boxOf(item.screen_clip)}}
                              : std::nullopt);
    switch (item.kind) {
    case ORION_DRAW_KIND_RECT:
      rectangle(item, clip);
      break;
    case ORION_DRAW_KIND_GLYPH:
      glyph(item, clip);
      break;
    case ORION_DRAW_KIND_IMAGE:
      image(item, clip, unit);
      break;
    }
  }
  mesh_.setTurn(std::nullopt);
  atlas_.upload();
  mesh_.build(atlas_);
}

} // namespace dw_ui_modern
