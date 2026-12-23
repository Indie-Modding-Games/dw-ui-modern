#pragma once

#include <dwe_ui_backend.h>
#include <orion.h>

#include <cstdint>
#include <functional>
#include <map>
#include <optional>
#include <tuple>
#include <vector>

namespace dw_ui_modern {

// Where a mask is: a page of the atlas and its texels.
struct Slot {
  std::uint32_t page = 0;
  std::uint32_t x = 0;
  std::uint32_t y = 0;
  std::uint32_t width = 0;
  std::uint32_t height = 0;
};

// A corner of a box: how round it is and the borders that meet in it, the one of its upright side
// and the one of its level side. `size` is in texels and at least as large as all of them.
struct Corner {
  float radius = 0.0F;
  float upright = 0.0F;
  float level = 0.0F;
  bool drawsUpright = true;
  bool drawsLevel = true;
  std::uint32_t size = 0;
};

// The 8-bit masks of the glyphs and shapes as white, premultiplied texels in pages of textures. A
// mask is never dropped: the runtime hands each glyph out once.
class Atlas {
public:
  static constexpr std::uint32_t PageSize = 512;

  explicit Atlas(const dwe_ui_host& host) : host_{&host} {}
  Atlas(const Atlas&) = delete;
  Atlas& operator=(const Atlas&) = delete;
  Atlas(Atlas&&) = delete;
  Atlas& operator=(Atlas&&) = delete;
  ~Atlas();

  void addGlyph(const OrionGlyphUpload& glyph);
  [[nodiscard]] const Slot* glyph(const OrionGlyphKey& key) const;
  // A texel that is always full.
  [[nodiscard]] Slot solid();
  // The masks of a corner, `size` texels square; the last row and column hold for the rest of the
  // sides.
  [[nodiscard]] Slot cornerFill(const Corner& corner);
  [[nodiscard]] Slot cornerBorder(const Corner& corner);
  // A mask made once by name, its coverage given per texel.
  [[nodiscard]] Slot shape(int name, std::uint32_t size,
                           const std::function<float(std::uint32_t, std::uint32_t)>& coverage);

  // Makes the textures of the pages that changed; call before texture().
  void upload();
  [[nodiscard]] dwe_ui_tex texture(std::uint32_t page) const { return pages_.at(page).texture; }

private:
  using CornerKey = std::tuple<bool, int, int, int, bool, bool, std::uint32_t>;

  struct Page {
    std::vector<std::uint8_t> texels;
    std::uint32_t x = 1;
    std::uint32_t y = 1;
    std::uint32_t row = 0;
    dwe_ui_tex texture = 0;
    bool dirty = true;
  };

  [[nodiscard]] Slot cornerMask(const CornerKey& key,
                                const std::function<float(float, float)>& coverage);
  [[nodiscard]] Slot take(std::uint32_t width, std::uint32_t height);
  void put(const Slot& slot, std::uint32_t x, std::uint32_t y, std::uint8_t alpha);

  const dwe_ui_host* host_;
  std::vector<Page> pages_;
  std::map<std::tuple<std::uint16_t, std::uint16_t, std::uint16_t>, Slot> glyphs_;
  std::map<CornerKey, Slot> corners_;
  std::map<int, Slot> shapes_;
  std::optional<Slot> solid_;
};

} // namespace dw_ui_modern
