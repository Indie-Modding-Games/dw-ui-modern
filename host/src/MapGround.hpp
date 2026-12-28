#pragma once

#include <array>
#include <cstddef>
#include <cstdint>
#include <optional>
#include <vector>

namespace dw_ui_modern {

struct Image {
  std::uint32_t width = 0;
  std::uint32_t height = 0;
  std::vector<std::uint8_t> pixels;
};

enum class MapCell : std::uint8_t { Blocked, Walkable, Exit };

// The map's own picture, small and opaque: a place of the grid (column, row, 1) times the rows of
// `fromGrid` gives u * w, v * w and w.
struct MapPicture {
  Image image;
  std::array<float, 9> fromGrid{};

  [[nodiscard]] bool empty() const { return image.width == 0 || image.height == 0; }
};

// The walkable ground of a map, row by row: rows go along +Z and columns along +X.
struct MapGrid {
  int columns = 0;
  int rows = 0;
  std::vector<MapCell> cells;
  float cellSize = 100.0F;
  float originX = 0.0F;
  float originZ = 0.0F;
  MapPicture picture{};
};

[[nodiscard]] inline std::size_t indexOf(const MapGrid& grid, int column, int row) {
  return (static_cast<std::size_t>(row) * static_cast<std::size_t>(grid.columns)) +
         static_cast<std::size_t>(column);
}

// The part of the grid the disc can ever show; it may reach past the grid.
struct MapLayout {
  int firstColumn = 0;
  int firstRow = 0;
  int columns = 0;
  int rows = 0;
};

// What the minimap shows of a map: one whose open ground fits in the disc stands still, whole and
// centred; a wider one follows the player and stops at the ground's edges.
struct MapStage {
  MapLayout layout;
  // World units from the disc's centre to its rim.
  float viewRadius = 0.0F;
  bool still = true;
  float minX = 0.0F;
  float maxX = 0.0F;
  float minZ = 0.0F;
  float maxZ = 0.0F;

  [[nodiscard]] float centreX(float playerX) const;
  [[nodiscard]] float centreZ(float playerZ) const;
};

// The grid without its scraps, nor on a wide map the posts and stones in its ground.
[[nodiscard]] MapGrid groundOf(MapGrid grid);

// None when nothing is open in the grid.
[[nodiscard]] std::optional<MapStage> stageOf(const MapGrid& grid);

} // namespace dw_ui_modern
