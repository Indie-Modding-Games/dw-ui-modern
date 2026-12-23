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

int steps(float length) {
  return static_cast<int>(std::lround(length * CornerSteps));
}

float fromSteps(int count) {
  return static_cast<float>(count) / CornerSteps;
}

float coverOf(float distance) {
  return std::clamp(0.5F - distance, 0.0F, 1.0F);
}

// The coverage below is that of the runtime's own shader (orion-wgpu: shader.wgsl), measured from
// the corner of the box.
float outerCover(float radius, float x, float y) {
  const float across = radius - x;
  const float down = radius - y;
  return coverOf(std::hypot(std::max(across, 0.0F), std::max(down, 0.0F)) +
                 std::min(std::max(across, down), 0.0F) - radius);
}

float ellipseDistance(float x, float y, float across, float down) {
  const float scaled = std::hypot(x / across, y / down);
  return scaled * (scaled - 1.0F) / std::hypot(x / (across * across), y / (down * down));
}

// To the line between the border and what is inside it.
float innerDistance(const Corner& corner, float x, float y) {
  const float edgeX = corner.upright - x;
  const float edgeY = corner.level - y;
  const float across = corner.radius - corner.upright;
  const float down = corner.radius - corner.level;
  if (across > 0.0F && down > 0.0F && edgeX + across > 0.0F && edgeY + down > 0.0F) {
    return ellipseDistance(edgeX + across, edgeY + down, across, down);
  }
  return std::max(edgeX, edgeY);
}

// Two sides meet on the line from the outer corner to the inner one.
bool drawsAt(const Corner& corner, float x, float y) {
  const bool level =
      corner.upright <= 0.0F || (corner.level > 0.0F && y / corner.level <= x / corner.upright);
  return level ? corner.drawsLevel : corner.drawsUpright;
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

Slot Atlas::cornerMask(const CornerKey& key, const std::function<float(float, float)>& coverage) {
  if (const auto known = corners_.find(key); known != corners_.end()) {
    return known->second;
  }
  const std::uint32_t size = std::get<std::uint32_t>(key);
  const Slot slot = take(size, size);
  for (std::uint32_t y = 0; y < slot.height; ++y) {
    for (std::uint32_t x = 0; x < slot.width; ++x) {
      put(slot, x, y,
          alphaOf(coverage(static_cast<float>(x) + 0.5F, static_cast<float>(y) + 0.5F)));
    }
  }
  return corners_.emplace(key, slot).first->second;
}

Slot Atlas::cornerFill(const Corner& corner) {
  const int radius = steps(corner.radius);
  return cornerMask({true, radius, 0, 0, true, true, corner.size},
                    [r = fromSteps(radius)](float x, float y) { return outerCover(r, x, y); });
}

Slot Atlas::cornerBorder(const Corner& corner) {
  const int radius = steps(corner.radius);
  const int upright = steps(corner.upright);
  const int level = steps(corner.level);
  const Corner made{.radius = fromSteps(radius),
                    .upright = fromSteps(upright),
                    .level = fromSteps(level),
                    .drawsUpright = corner.drawsUpright,
                    .drawsLevel = corner.drawsLevel,
                    .size = corner.size};
  return cornerMask(
      {false, radius, upright, level, corner.drawsUpright, corner.drawsLevel, corner.size},
      [&made](float x, float y) {
        return drawsAt(made, x, y)
                   ? outerCover(made.radius, x, y) -
                         std::min(outerCover(made.radius, x, y), coverOf(innerDistance(made, x, y)))
                   : 0.0F;
      });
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
