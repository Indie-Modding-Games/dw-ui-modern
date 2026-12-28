#include <doctest/doctest.h>

#include <array>
#include <chrono>
#include <cstddef>
#include <cstdint>
#include <optional>
#include <stop_token>
#include <string>
#include <string_view>
#include <thread>
#include <vector>

#include "Atlas.hpp"
#include "MapGround.hpp"
#include "MapPaint.hpp"
#include "Mesh.hpp"
#include "Minimap.hpp"

namespace dw_ui_modern {
namespace {

// A grid from rows of characters: '#' blocked, '.' walkable, 'E' exit.
MapGrid gridOf(const std::vector<std::string_view>& rows) {
  MapGrid grid{
      .columns = static_cast<int>(rows.front().size()),
      .rows = static_cast<int>(rows.size()),
      .cells = {},
      .cellSize = 100.0F,
      .originX = -500.0F,
      .originZ = -300.0F,
  };
  for (const std::string_view row : rows) {
    for (const char cell : row) {
      MapCell kind = MapCell::Walkable;
      if (cell == '#') {
        kind = MapCell::Blocked;
      } else if (cell == 'E') {
        kind = MapCell::Exit;
      }
      grid.cells.push_back(kind);
    }
  }
  return grid;
}

std::uint32_t texelAt(const Image& image, std::uint32_t x, std::uint32_t y) {
  const std::size_t offset = ((static_cast<std::size_t>(y) * image.width) + x) * 4;
  std::uint32_t rgba = 0;
  for (std::size_t channel = 0; channel < 4; ++channel) {
    rgba = (rgba << 8U) | static_cast<std::uint32_t>(image.pixels[offset + channel]);
  }
  return rgba;
}

TEST_CASE("a room stands still in the disc, whole and centred") {
  const std::optional<MapStage> made = stageOf(gridOf({
      "##########",
      "##........",
      "##.......E",
      "##########",
  }));
  REQUIRE(made.has_value());
  const MapStage stage = made.value_or(MapStage{});
  CHECK(stage.still);
  // Columns 2 to 9 and rows 1 and 2: the middle is column 6, row 2, wherever the player is.
  CHECK(stage.centreX(-5000.0F) == doctest::Approx(100.0F));
  CHECK(stage.centreX(5000.0F) == doctest::Approx(100.0F));
  CHECK(stage.centreZ(0.0F) == doctest::Approx(-100.0F));
  // A small room is not blown up past the closest view.
  CHECK(stage.viewRadius == doctest::Approx(500.0F));
  // The painting has all the disc shows.
  CHECK(stage.layout.firstColumn == 1);
  CHECK(stage.layout.columns == 10);
  CHECK(stage.layout.firstRow == -3);
  CHECK(stage.layout.rows == 10);
}

TEST_CASE("a wide map follows the player and stops near the ground's edges") {
  const std::string open(60, '.');
  const std::vector<std::string_view> rows(12, open);
  const MapStage stage = stageOf(gridOf(rows)).value_or(MapStage{});
  CHECK_FALSE(stage.still);
  CHECK(stage.viewRadius == doctest::Approx(1800.0F));
  // Along the long side it goes with the player; across the short one it stays in the middle.
  CHECK(stage.centreX(2000.0F) == doctest::Approx(2000.0F));
  CHECK(stage.centreX(-500.0F) == doctest::Approx(-500.0F + 1350.0F));
  CHECK(stage.centreZ(-300.0F) == doctest::Approx(300.0F));
  CHECK(stage.centreZ(900.0F) == doctest::Approx(300.0F));
}

TEST_CASE("a map without open ground has no stage") {
  CHECK_FALSE(stageOf(gridOf({"###", "###"})).has_value());
  CHECK_FALSE(stageOf(MapGrid{}).has_value());
}

TEST_CASE("scraps of open ground are left out unless a way out touches them") {
  std::vector<std::string> rows(20, std::string(40, '#'));
  for (std::size_t row = 1; row < 15; ++row) {
    rows[row].replace(1, 20, 20, '.');
  }
  rows[3][30] = '.'; // a cell nobody reaches
  rows[8][30] = '.'; // one with an exit beside it
  rows[8][31] = 'E';
  rows[18][38] = 'E'; // an exit away from any ground
  rows[10][5] = '#';  // a post
  for (std::size_t row = 4; row < 9; ++row) {
    rows[row].replace(12, 5, 5, '#'); // a house
  }
  const MapGrid ground = groundOf(gridOf(std::vector<std::string_view>{rows.begin(), rows.end()}));
  const auto at = [&](std::size_t column, std::size_t row) {
    return ground.cells[(row * 40U) + column];
  };
  CHECK(at(5, 5) == MapCell::Walkable);
  CHECK(at(30, 3) == MapCell::Blocked);
  CHECK(at(30, 8) == MapCell::Walkable);
  CHECK(at(31, 8) == MapCell::Exit);
  CHECK(at(38, 18) == MapCell::Blocked);
  CHECK(at(5, 10) == MapCell::Walkable);
  CHECK(at(14, 6) == MapCell::Blocked);
}

// The alpha of a painting at a place of the grid, in cells.
std::uint32_t paintedAt(const Image& image, const MapStage& stage, int pixels, float column,
                        float row) {
  const auto x = static_cast<std::uint32_t>(
      (column - static_cast<float>(stage.layout.firstColumn)) * static_cast<float>(pixels));
  const auto y = static_cast<std::uint32_t>((row - static_cast<float>(stage.layout.firstRow)) *
                                            static_cast<float>(pixels));
  return texelAt(image, x, y);
}

TEST_CASE("the ground is painted with a smooth outline and its ways out") {
  constexpr int Pixels = 8;
  const MapGrid grid = gridOf({
      "##########",
      "#......###",
      "#......###",
      "#.......EE",
      "#.......EE",
      "##########",
  });
  const MapStage stage = stageOf(grid).value_or(MapStage{});
  const GroundStyle style{
      .floor = 0x204060FF, .edge = 0xFFFFFFFF, .exit = 0xFF8000FF, .picture = 0.0F};
  const Image image = paintGround(grid, stage, style, Pixels);
  REQUIRE(image.width == static_cast<std::uint32_t>(stage.layout.columns * Pixels));
  CHECK(paintedAt(image, stage, Pixels, 3.5F, 2.5F) == 0x204060FF);
  CHECK(paintedAt(image, stage, Pixels, 9.0F, 4.0F) == 0xFF8000FF);
  CHECK((paintedAt(image, stage, Pixels, 0.2F, 2.5F) & 0xFFU) == 0);
  // The outline is on the wall's side of the ground, and cuts the corners.
  CHECK((paintedAt(image, stage, Pixels, 1.1F, 2.5F) >> 24U) > 0x80U);
  CHECK((paintedAt(image, stage, Pixels, 1.05F, 1.05F) & 0xFFU) < 0x80U);
}

TEST_CASE("the map's picture lies on the ground, and dimmed round it") {
  constexpr int Pixels = 4;
  MapGrid grid = gridOf({
      "########",
      "#......#",
      "#......#",
      "########",
  });
  // Two texels, red on the left half of the grid and green on the right one.
  grid.picture.image = {.width = 2, .height = 1, .pixels = {0xFF, 0, 0, 0xFF, 0, 0xFF, 0, 0xFF}};
  grid.picture.fromGrid = {1.0F / 8.0F, 0.0F, 0.0F, 0.0F, 1.0F / 4.0F, 0.0F, 0.0F, 0.0F, 1.0F};
  const MapStage stage = stageOf(grid).value_or(MapStage{});
  const GroundStyle style{
      .floor = 0x000000FF, .edge = 0, .picture = 1.0F, .around = 1.0F, .dim = 0.5F, .gain = 1.0F};
  const Image image = paintGround(grid, stage, style, Pixels);
  CHECK(paintedAt(image, stage, Pixels, 1.8F, 2.0F) == 0xFF0000FF);
  CHECK(paintedAt(image, stage, Pixels, 6.2F, 2.0F) == 0x00FF00FF);
  CHECK((paintedAt(image, stage, Pixels, 0.3F, 0.3F) >> 24U) == 0x80U);
  // Past the picture there is nothing.
  CHECK(paintedAt(image, stage, Pixels, 4.0F, -1.0F) == 0);
}

TEST_CASE("a painting nobody waits for any more gives up") {
  std::stop_source stop;
  stop.request_stop();
  const MapGrid grid = gridOf({"....", "...."});
  const MapStage stage = stageOf(grid).value_or(MapStage{});
  CHECK(paintGround(grid, stage, {}, 4, stop.get_token()).width == 0);
}

// A map of 6 by 6 cells of 100 units, all of it open, whose disc is drawn at 100 pixels a side.
class Shown {
public:
  Shown() {
    gfx_.size = sizeof(gfx_);
    gfx_.texture_create = [](void*, std::uint32_t, std::uint32_t, const std::uint8_t*) {
      return dwe_ui_tex{7};
    };
    gfx_.texture_destroy = [](void*, dwe_ui_tex) {};
    gfx_.geometry_create = [](void*, const dwe_ui_vertex*, std::uint32_t, const std::int32_t*,
                              std::uint32_t) { return dwe_ui_geom{1}; };
    gfx_.geometry_release = [](void*, dwe_ui_geom) {};
    host_.size = sizeof(host_);
    host_.gfx = &gfx_;
    const std::vector<std::uint8_t> cells(36, 1);
    map.setGrid({.size = sizeof(dwe_ui_minimap_grid),
                 .columns = 6,
                 .rows = 6,
                 .cells = cells.data(),
                 .cell_size_q16 = 100 << 16,
                 .origin_x_q16 = 0,
                 .origin_z_q16 = 0,
                 .picture = nullptr});
    map.setMarkers({.x_q16 = 300 << 16, .z_q16 = 300 << 16, .facing_x_q16 = 0, .facing_z_q16 = 1},
                   nullptr, {}, {});
  }

  std::size_t draws() {
    mesh_.clear();
    map.draw(mesh_, atlas_, {0.0F, 0.0F, 100.0F, 100.0F}, 1.0F, 1.0F);
    atlas_.upload();
    mesh_.build(atlas_);
    return mesh_.draws().size();
  }

private:
  dwe_ui_host_gfx gfx_{};
  dwe_ui_host host_{};
  Atlas atlas_{host_};
  Mesh mesh_{host_};

public:
  Minimap map{host_};
};

TEST_CASE("the disc shows the ground once it is painted") {
  Shown disc;
  // The disc, its rings and the player's arrow are of the atlas: one draw.
  CHECK(disc.draws() == 1);
  bool ready = false;
  for (int wait = 0; wait < 200 && !ready; ++wait) {
    std::this_thread::sleep_for(std::chrono::milliseconds{10});
    ready = disc.map.takePainting();
  }
  REQUIRE(ready);
  CHECK(disc.draws() == 3);
  CHECK_FALSE(disc.map.takePainting());
  disc.map.setSkin("devvago");
  // The other look's ground is painted while this one still shows.
  CHECK(disc.draws() == 3);
}

} // namespace
} // namespace dw_ui_modern
