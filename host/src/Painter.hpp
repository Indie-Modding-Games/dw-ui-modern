#pragma once

#include <orion.h>

#include <functional>
#include <map>
#include <optional>
#include <span>
#include <string>
#include <string_view>
#include <vector>

#include "Atlas.hpp"
#include "Mesh.hpp"
#include "Minimap.hpp"

namespace dw_ui_modern {

// Turns the runtime's display list into the host's triangles.
class Painter {
public:
  explicit Painter(const dwe_ui_host& host) : host_{&host}, atlas_{host}, mesh_{host}, map_{host} {}
  Painter(const Painter&) = delete;
  Painter& operator=(const Painter&) = delete;
  Painter(Painter&&) = delete;
  Painter& operator=(Painter&&) = delete;
  ~Painter();

  [[nodiscard]] Minimap& minimap() { return map_; }
  // The picture the minimap is drawn in.
  void setMinimapImage(std::uint32_t image) { mapImage_ = image; }
  // The picture that shows what the game lends under a name.
  void setLentImage(std::uint32_t image, std::string_view name);
  // Asks for what is lent now; whether any of it changed.
  bool takeLent();
  void addGlyphs(std::span<const OrionGlyphUpload> glyphs);
  // `items` is the frame that shows them first.
  void addImages(std::span<const OrionImageUpload> images, std::span<const OrionDrawItem> items);
  // `unit` is the pixels of a logical one.
  void paint(std::span<const OrionDrawItem> items, float unit);
  [[nodiscard]] const std::vector<dwe_ui_draw>& draws() const { return mesh_.draws(); }

private:
  struct Picture {
    dwe_ui_tex texture = 0;
    float width = 1.0F;
    float height = 1.0F;
  };

  struct Lent {
    std::string name;
    dwe_ui_tex texture = 0;
  };

  void nineParts(const Box& box, float size, const Colour& colour, const Box& clip, bool middle,
                 const std::function<Slot(bool, bool)>& mask);
  void rectangle(const OrionDrawItem& item, const Box& clip);
  void glyph(const OrionDrawItem& item, const Box& clip);
  void image(const OrionDrawItem& item, const Box& clip, float unit);

  const dwe_ui_host* host_;
  Atlas atlas_;
  Mesh mesh_;
  Minimap map_;
  std::optional<std::uint32_t> mapImage_;
  std::map<std::uint32_t, Picture> images_;
  std::map<std::uint32_t, Lent> lent_;
};

} // namespace dw_ui_modern
