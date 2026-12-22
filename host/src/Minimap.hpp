#pragma once

#include <dwe_ui_backend.h>

#include <cstdint>
#include <vector>

#include "Atlas.hpp"
#include "Mesh.hpp"

namespace dw_ui_modern {

// The disc of the map round the player, north-up, that `host:minimap` shows: the host draws it in
// the picture's box, so a moving player costs no script.
class Minimap {
public:
  explicit Minimap(const dwe_ui_host& host) : host_{&host} {}
  Minimap(const Minimap&) = delete;
  Minimap& operator=(const Minimap&) = delete;
  Minimap(Minimap&&) = delete;
  Minimap& operator=(Minimap&&) = delete;
  ~Minimap();

  void setGrid(const dwe_ui_minimap_grid& grid);
  // Whether the picture changed.
  bool setMarkers(const dwe_ui_marker& player, const dwe_ui_marker* partner,
                  std::vector<dwe_ui_marker> enemies, std::vector<dwe_ui_marker> items);
  void draw(Mesh& mesh, Atlas& atlas, const Box& box, float unit, float opacity);

private:
  struct Marks {
    dwe_ui_marker player{};
    std::vector<dwe_ui_marker> partner;
    std::vector<dwe_ui_marker> enemies;
    std::vector<dwe_ui_marker> items;
  };
  struct Look;

  void marker(Mesh& mesh, Atlas& atlas, const dwe_ui_marker& mark, const Look& look, Point centre,
              float radius);

  const dwe_ui_host* host_;
  dwe_ui_tex picture_ = 0;
  // The shown part of the grid in world units, and how far the disc sees.
  Point origin_;
  Point size_;
  float view_ = 0.0F;
  Marks marks_;
};

} // namespace dw_ui_modern
