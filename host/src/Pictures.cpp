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

void Pictures::take(std::span<const OrionImageUpload> images,
                    std::span<const OrionDrawItem> items) {
  for (const OrionImageUpload& image : images) {
    drop(image.id);
    unsettled_.erase(image.id);
  }
  std::erase_if(unsettled_,
                [&](const auto& kept) { return settle(kept.first, kept.second.data(), items); });
  for (const OrionImageUpload& image : images) {
    made_[image.id] = {.width = static_cast<float>(image.width),
                       .height = static_cast<float>(image.height)};
    if (!settle(image.id, image.rgba, items)) {
      const std::span texels{image.rgba, std::size_t{image.width} * image.height * TexelBytes};
      unsettled_[image.id].assign(texels.begin(), texels.end());
    }
  }
}

bool Pictures::settle(std::uint32_t image, const std::uint8_t* texels,
                      std::span<const OrionDrawItem> items) {
  const dwe_ui_host_gfx& gfx = *host_->gfx;
  const bool canShrink = gfx.size > offsetof(dwe_ui_host_gfx, texture_create_mipmapped) &&
                         gfx.texture_create_mipmapped != nullptr;
  Picture& picture = made_[image];
  const auto shows = [image](const OrionDrawItem& item) {
    return item.kind == ORION_DRAW_KIND_IMAGE && item.image == image;
  };
  const bool shrinks = canShrink && std::ranges::any_of(items, [&](const OrionDrawItem& item) {
                         return shows(item) && !item.pixelated && isLarge(item, picture);
                       });
  if (!shrinks && (picture.texture != 0 || std::ranges::none_of(items, shows))) {
    return false;
  }
  drop(image);
  picture.texture = (shrinks ? gfx.texture_create_mipmapped : gfx.texture_create)(
      host_->user, static_cast<std::uint32_t>(picture.width),
      static_cast<std::uint32_t>(picture.height), texels);
  return shrinks || !canShrink;
}

const Pictures::Picture* Pictures::find(std::uint32_t image) const {
  const auto found = made_.find(image);
  return found == made_.end() || found->second.texture == 0 ? nullptr : &found->second;
}

} // namespace dw_ui_modern
