#include "Painter.hpp"

#include <algorithm>
#include <cmath>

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

// One axis of a nine-part box: the corner, the middle that holds its last texel, the corner back.
std::array<Stretch, 3> stretches(float from, float to, float corner, float texel) {
  const float half = std::ceil((to - from) / 2.0F);
  const float near = std::min(corner, half);
  const float far = std::min(corner, to - from - near);
  const float hold = (texel + near - 0.5F) / Page;
  return {{{from, from + near, texel / Page, (texel + near) / Page},
           {from + near, to - far, hold, hold},
           {to - far, to, (texel + far) / Page, texel / Page}}};
}

} // namespace

Painter::~Painter() {
  for (const auto& [id, texture] : images_) {
    host_->gfx->texture_destroy(host_->user, texture);
  }
}

void Painter::addGlyphs(std::span<const OrionGlyphUpload> glyphs) {
  for (const OrionGlyphUpload& glyph : glyphs) {
    atlas_.addGlyph(glyph);
  }
}

void Painter::addImages(std::span<const OrionImageUpload> images) {
  for (const OrionImageUpload& image : images) {
    dwe_ui_tex& texture = images_[image.id];
    if (texture != 0) {
      host_->gfx->texture_destroy(host_->user, texture);
    }
    texture = host_->gfx->texture_create(host_->user, image.width, image.height, image.rgba);
  }
}

void Painter::rectangle(const OrionDrawItem& item, const Box& clip) {
  const Box box = snapped(boxOf(item.rect));
  const float radius =
      std::min({item.radius, (box.right - box.left) / 2.0F, (box.bottom - box.top) / 2.0F});
  const Colour fill = colourOf(item.color);
  if (radius <= 0.0F && item.border_width <= 0.0F) {
    const Slot solid = atlas_.solid();
    const Box uv{
        (static_cast<float>(solid.x) + 1.0F) / Page, (static_cast<float>(solid.y) + 1.0F) / Page,
        (static_cast<float>(solid.x) + 2.0F) / Page, (static_cast<float>(solid.y) + 2.0F) / Page};
    mesh_.usePage(solid.page);
    mesh_.quad(box, uv, fill, clip);
    return;
  }
  const Corner corner = atlas_.corner(radius, item.border_width);
  const auto parts = [&](const Slot& mask, const Colour& colour, bool middle) {
    const auto size = static_cast<float>(corner.size);
    const auto across = stretches(box.left, box.right, size, static_cast<float>(mask.x));
    const auto down = stretches(box.top, box.bottom, size, static_cast<float>(mask.y));
    mesh_.usePage(mask.page);
    for (std::size_t row = 0; row < down.size(); ++row) {
      for (std::size_t column = 0; column < across.size(); ++column) {
        if (row == 1 && column == 1 && !middle) {
          continue;
        }
        mesh_.quad({across[column].from, down[row].from, across[column].to, down[row].to},
                   {across[column].uvFrom, down[row].uvFrom, across[column].uvTo, down[row].uvTo},
                   colour, clip);
      }
    }
  };
  parts(corner.fill, fill, true);
  if (item.border_width > 0.0F) {
    parts(corner.border, colourOf(item.border_color), false);
  }
}

void Painter::glyph(const OrionDrawItem& item, const Box& clip) {
  const Slot* slot = atlas_.glyph(item.glyph);
  if (slot == nullptr) {
    return;
  }
  const float left = std::round(item.rect[0]);
  const float top = std::round(item.rect[1]);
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
  const auto found = images_.find(item.image);
  if (found != images_.end() && found->second != 0) {
    mesh_.useTexture(found->second);
    mesh_.quad(snapped(boxOf(item.rect)), {0.0F, 0.0F, 1.0F, 1.0F},
               {1.0F, 1.0F, 1.0F, item.color[3]}, clip);
  }
}

void Painter::paint(std::span<const OrionDrawItem> items, float unit) {
  mesh_.clear();
  for (const OrionDrawItem& item : items) {
    const Box clip = boxOf(item.clip);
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
  atlas_.upload();
  mesh_.build(atlas_);
}

} // namespace dw_ui_modern
