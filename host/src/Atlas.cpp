#include "Atlas.hpp"

#include <algorithm>
#include <cmath>

namespace dw_ui_modern {
namespace {

// Radii and borders are told apart by quarters of a pixel.
constexpr float CornerSteps = 4.0F;

std::uint8_t alphaOf(float coverage) {
  return static_cast<std::uint8_t>(std::lround(std::clamp(coverage, 0.0F, 1.0F) * 255.0F));
}

} // namespace

Atlas::~Atlas() {
  for (const Page& page : pages_) {
    if (page.texture != 0) {
      host_->gfx->texture_destroy(host_->user, page.texture);
    }
  }
}

Slot Atlas::take(std::uint32_t width, std::uint32_t height) {
  const auto room = [&](Page& page) {
    if (page.x + width + 1 > PageSize) {
      page.x = 1;
      page.y += page.row + 1;
      page.row = 0;
    }
    return page.y + height + 1 <= PageSize;
  };
  if (pages_.empty() || !room(pages_.back())) {
    pages_.push_back({.texels = std::vector<std::uint8_t>(std::size_t{PageSize} * PageSize * 4)});
  }
  Page& page = pages_.back();
  const Slot slot{.page = static_cast<std::uint32_t>(pages_.size() - 1),
                  .x = page.x,
                  .y = page.y,
                  .width = std::min(width, PageSize - 2),
                  .height = std::min(height, PageSize - 2)};
  page.x += width + 1;
  page.row = std::max(page.row, height);
  page.dirty = true;
  return slot;
}

void Atlas::put(const Slot& slot, std::uint32_t x, std::uint32_t y, std::uint8_t alpha) {
  const std::size_t at = ((std::size_t{slot.y + y} * PageSize) + slot.x + x) * 4;
  std::fill_n(pages_[slot.page].texels.begin() + static_cast<std::ptrdiff_t>(at), 4, alpha);
}

void Atlas::addGlyph(const OrionGlyphUpload& glyph) {
  const Slot slot = take(glyph.width, glyph.height);
  for (std::uint32_t y = 0; y < slot.height; ++y) {
    for (std::uint32_t x = 0; x < slot.width; ++x) {
      put(slot, x, y, glyph.alpha[(std::size_t{y} * glyph.width) + x]);
    }
  }
  glyphs_.insert_or_assign({glyph.key.font, glyph.key.glyph, glyph.key.size}, slot);
}

const Slot* Atlas::glyph(const OrionGlyphKey& key) const {
  const auto found = glyphs_.find({key.font, key.glyph, key.size});
  return found == glyphs_.end() ? nullptr : &found->second;
}

Slot Atlas::solid() {
  if (!solid_) {
    solid_ = shape(-1, 3, [](std::uint32_t, std::uint32_t) { return 1.0F; });
  }
  return *solid_;
}

Slot Atlas::shape(int name, std::uint32_t size,
                  const std::function<float(std::uint32_t, std::uint32_t)>& coverage) {
  const auto known = shapes_.find(name);
  if (known != shapes_.end()) {
    return known->second;
  }
  const Slot slot = take(size, size);
  for (std::uint32_t y = 0; y < slot.height; ++y) {
    for (std::uint32_t x = 0; x < slot.width; ++x) {
      put(slot, x, y, alphaOf(coverage(x, y)));
    }
  }
  return shapes_.emplace(name, slot).first->second;
}

// The coverage of the runtime's own shader (orion-wgpu: shader.wgsl), as a mask per corner.
Corner Atlas::corner(float radius, float border) {
  const std::pair key{static_cast<int>(std::lround(radius * CornerSteps)),
                      static_cast<int>(std::lround(border * CornerSteps))};
  if (const auto known = corners_.find(key); known != corners_.end()) {
    return known->second;
  }
  const float r = static_cast<float>(key.first) / CornerSteps;
  const float b = static_cast<float>(key.second) / CornerSteps;
  const auto size =
      std::min(static_cast<std::uint32_t>(std::ceil(std::max(r, b))) + 2U, (PageSize / 2) - 2);
  const Corner made{.fill = take(size, size), .border = take(size, size), .size = size};
  for (std::uint32_t y = 0; y < size; ++y) {
    for (std::uint32_t x = 0; x < size; ++x) {
      const float qx = r - (static_cast<float>(x) + 0.5F);
      const float qy = r - (static_cast<float>(y) + 0.5F);
      const float d =
          std::hypot(std::max(qx, 0.0F), std::max(qy, 0.0F)) + std::min(std::max(qx, qy), 0.0F) - r;
      const float outer = std::clamp(0.5F - d, 0.0F, 1.0F);
      const float inner = b > 0.0F ? std::clamp(0.5F - (d + b), 0.0F, 1.0F) : outer;
      put(made.fill, x, y, alphaOf(outer));
      put(made.border, x, y, alphaOf(outer - inner));
    }
  }
  return corners_.emplace(key, made).first->second;
}

void Atlas::upload() {
  for (Page& page : pages_) {
    if (!page.dirty) {
      continue;
    }
    if (page.texture != 0) {
      host_->gfx->texture_destroy(host_->user, page.texture);
    }
    page.texture = host_->gfx->texture_create(host_->user, PageSize, PageSize, page.texels.data());
    page.dirty = false;
  }
}

} // namespace dw_ui_modern
