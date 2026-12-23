#include "Pictures.hpp"

#include <algorithm>
#include <cstddef>

namespace dw_ui_modern {
namespace {

constexpr std::size_t TexelBytes = 4;

// Texels a side from which a piece of a sheet stands far enough from its neighbours to be averaged.
constexpr float LargePiece = 140.0F;

// Whether a piece is the picture itself or a large one of a sheet; the small ones would run into
// their neighbours when the sheet is made smaller.
bool isLarge(const OrionDrawItem& item, const Pictures::Picture& picture) {
  const float width = item.source[2];
  const float height = item.source[3];
  return width * height >= picture.width * picture.height / 2.0F ||
         std::min(width, height) >= LargePiece;
}

} // namespace

Pictures::~Pictures() {
  for (const auto& [id, picture] : made_) {
    host_->gfx->texture_destroy(host_->user, picture.texture);
  }
}

void Pictures::drop(std::uint32_t image) {
  auto& texture = made_[image].texture;
  if (texture != 0) {
    host_->gfx->texture_destroy(host_->user, texture);
    texture = 0;
  }
}

void Pictures::add(std::span<const OrionImageUpload> images) {
  for (const OrionImageUpload& image : images) {
    drop(image.id);
    const std::span texels{image.rgba, std::size_t{image.width} * image.height * TexelBytes};
    unsettled_[image.id].assign(texels.begin(), texels.end());
    made_[image.id] = {.width = static_cast<float>(image.width),
                       .height = static_cast<float>(image.height)};
  }
}

void Pictures::show(std::span<const OrionDrawItem> items) {
  const dwe_ui_host_gfx& gfx = *host_->gfx;
  const bool canShrink = gfx.size > offsetof(dwe_ui_host_gfx, texture_create_mipmapped) &&
                         gfx.texture_create_mipmapped != nullptr;
  for (const OrionDrawItem& item : items) {
    if (unsettled_.empty()) {
      return;
    }
    if (item.kind != ORION_DRAW_KIND_IMAGE) {
      continue;
    }
    const auto texels = unsettled_.find(item.image);
    if (texels == unsettled_.end()) {
      continue;
    }
    Picture& picture = made_[item.image];
    const bool shrinks = canShrink && !item.pixelated && isLarge(item, picture);
    if (picture.texture != 0 && !shrinks) {
      continue;
    }
    drop(item.image);
    picture.texture = (shrinks ? gfx.texture_create_mipmapped : gfx.texture_create)(
        host_->user, static_cast<std::uint32_t>(picture.width),
        static_cast<std::uint32_t>(picture.height), texels->second.data());
    if (shrinks || !canShrink) {
      unsettled_.erase(texels);
    }
  }
}

const Pictures::Picture* Pictures::find(std::uint32_t image) const {
  const auto found = made_.find(image);
  return found == made_.end() || found->second.texture == 0 ? nullptr : &found->second;
}

} // namespace dw_ui_modern
