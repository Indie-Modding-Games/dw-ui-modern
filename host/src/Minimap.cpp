#include "Minimap.hpp"

#include <algorithm>
#include <cmath>
#include <functional>
#include <numbers>

namespace dw_ui_modern {
namespace {

constexpr std::uint8_t Blocked = 0;
constexpr std::uint8_t Exit = 2;
constexpr int CellPixels = 6;
constexpr int Segments = 96;
constexpr float MinView = 800.0F;
constexpr float MaxView = 1800.0F;
constexpr std::uint32_t WalkableColour = 0x86BCE2B0;
constexpr std::uint32_t EdgeColour = 0xE8F6FFFF;
constexpr std::uint32_t ExitColour = 0xFFB547FF;
constexpr std::uint32_t DiscColour = 0x0D121AD8;
constexpr std::uint32_t RingColour = 0x8FD8FFFF;
constexpr std::uint32_t ShadeColour = 0x8FD8FF70;
constexpr std::uint32_t GlowColour = 0x3AA8FF70;
constexpr std::uint32_t OutlineColour = 0x101418FF;
constexpr float RingWidth = 3.0F;
constexpr float ShadeWidth = 7.5F;
constexpr float GlowWidth = 10.0F;
constexpr std::uint32_t MarkTexels = 48;
constexpr int Samples = 4;

float real(std::int32_t q16) {
  return static_cast<float>(q16) / 65536.0F;
}

std::vector<Point> circle(Point centre, float radius) {
  std::vector<Point> points;
  points.reserve(Segments);
  for (int at = 0; at < Segments; ++at) {
    const float angle = 2.0F * std::numbers::pi_v<float> * static_cast<float>(at) / Segments;
    points.push_back(
        {centre.x + (radius * std::cos(angle)), centre.y + (radius * std::sin(angle))});
  }
  return points;
}

Colour faded(std::uint32_t rgba, float opacity) {
  Colour colour = colourOf(rgba);
  colour[3] *= opacity;
  return colour;
}

// The marks' shapes in a unit square: how deep a point is inside, negative outside.
constexpr std::array<Point, 4> Arrow{Point{0.50F, 0.04F}, Point{0.90F, 0.94F}, Point{0.50F, 0.72F},
                                     Point{0.10F, 0.94F}};

float arrowDepth(Point p) {
  bool inside = false;
  float distance = 1.0F;
  for (std::size_t at = 0, before = Arrow.size() - 1; at < Arrow.size(); before = at++) {
    const Point a = Arrow[at];
    const Point b = Arrow[before];
    if ((a.y > p.y) != (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y) / (b.y - a.y)) + a.x) {
      inside = !inside;
    }
    const Point d{b.x - a.x, b.y - a.y};
    const float t = std::clamp(
        (((p.x - a.x) * d.x) + ((p.y - a.y) * d.y)) / ((d.x * d.x) + (d.y * d.y)), 0.0F, 1.0F);
    distance = std::min(distance, std::hypot(p.x - (a.x + (t * d.x)), p.y - (a.y + (t * d.y))));
  }
  return inside ? distance : -distance;
}

float dotDepth(Point p) {
  return 0.46F - std::hypot(p.x - 0.5F, p.y - 0.5F);
}

float diamondDepth(Point p) {
  return 0.48F - (std::abs(p.x - 0.5F) + std::abs(p.y - 0.5F));
}

std::function<float(std::uint32_t, std::uint32_t)> coverage(float (*depth)(Point), float least) {
  return [depth, least](std::uint32_t x, std::uint32_t y) {
    int inside = 0;
    for (int at = 0; at < Samples * Samples; ++at) {
      const Point p{
          (static_cast<float>(x) + ((static_cast<float>(at % Samples) + 0.5F) / Samples)) /
              MarkTexels,
          (static_cast<float>(y) + ((static_cast<float>(at / Samples) + 0.5F) / Samples)) /
              MarkTexels};
      inside += depth(p) > least ? 1 : 0;
    }
    return static_cast<float>(inside) / (Samples * Samples);
  };
}

class Cells {
public:
  explicit Cells(const dwe_ui_minimap_grid& grid) : grid_{&grid} {}
  [[nodiscard]] std::uint8_t at(int column, int row) const {
    return column < 0 || row < 0 || column >= grid_->columns || row >= grid_->rows
               ? Blocked
               : grid_->cells[(row * grid_->columns) + column];
  }
  // The colour of a pixel of a cell; a wall next to it draws a line on that side.
  [[nodiscard]] std::uint32_t colour(int column, int row, int x, int y) const {
    const std::uint8_t cell = at(column, row);
    if (cell == Blocked || cell == Exit) {
      return cell == Exit ? ExitColour : 0U;
    }
    const bool edge = (x == 0 && at(column - 1, row) == Blocked) ||
                      (x == CellPixels - 1 && at(column + 1, row) == Blocked) ||
                      (y == 0 && at(column, row - 1) == Blocked) ||
                      (y == CellPixels - 1 && at(column, row + 1) == Blocked);
    return edge ? EdgeColour : WalkableColour;
  }

private:
  const dwe_ui_minimap_grid* grid_;
};

struct Bounds {
  int left = 0;
  int top = 0;
  int columns = 0;
  int rows = 0;
};

// The open cells and one blocked cell round them.
Bounds boundsOf(const dwe_ui_minimap_grid& grid) {
  const Cells cells{grid};
  int left = grid.columns;
  int top = grid.rows;
  int right = -1;
  int bottom = -1;
  for (int row = 0; row < grid.rows; ++row) {
    for (int column = 0; column < grid.columns; ++column) {
      if (cells.at(column, row) != Blocked) {
        left = std::min(left, column);
        right = std::max(right, column);
        top = std::min(top, row);
        bottom = std::max(bottom, row);
      }
    }
  }
  return right < 0 ? Bounds{} : Bounds{left - 1, top - 1, right - left + 3, bottom - top + 3};
}

std::vector<std::uint8_t> pictureOf(const dwe_ui_minimap_grid& grid, const Bounds& bounds) {
  const Cells cells{grid};
  const int width = bounds.columns * CellPixels;
  const int height = bounds.rows * CellPixels;
  std::vector<std::uint8_t> texels;
  texels.reserve(static_cast<std::size_t>(width) * static_cast<std::size_t>(height) * 4);
  for (int y = 0; y < height; ++y) {
    for (int x = 0; x < width; ++x) {
      const Colour colour =
          colourOf(cells.colour(bounds.left + (x / CellPixels), bounds.top + (y / CellPixels),
                                x % CellPixels, y % CellPixels));
      for (const float part :
           {colour[0] * colour[3], colour[1] * colour[3], colour[2] * colour[3], colour[3]}) {
        texels.push_back(static_cast<std::uint8_t>(std::lround(part * 255.0F)));
      }
    }
  }
  return texels;
}

bool same(const dwe_ui_marker& left, const dwe_ui_marker& right) {
  return left.x_q16 == right.x_q16 && left.z_q16 == right.z_q16 &&
         left.facing_x_q16 == right.facing_x_q16 && left.facing_z_q16 == right.facing_z_q16;
}

} // namespace

struct Minimap::Look {
  int shape = 0;
  float (*depth)(Point) = nullptr;
  float outline = 0.0F;
  float size = 0.0F;
  std::uint32_t colour = 0;
  // How far out it shows, in parts of the disc; one farther waits on the rim, dimmed, or hides.
  float rim = 1.0F;
  bool pinned = false;
  bool turns = false;
  float opacity = 1.0F;
};

Minimap::~Minimap() {
  if (picture_ != 0) {
    host_->gfx->texture_destroy(host_->user, picture_);
  }
}

void Minimap::setGrid(const dwe_ui_minimap_grid& grid) {
  if (picture_ != 0) {
    host_->gfx->texture_destroy(host_->user, picture_);
    picture_ = 0;
  }
  const Bounds bounds = boundsOf(grid);
  if (bounds.columns == 0) {
    return;
  }
  const float cell = real(grid.cell_size_q16);
  origin_ = {real(grid.origin_x_q16) + (static_cast<float>(bounds.left) * cell),
             real(grid.origin_z_q16) + (static_cast<float>(bounds.top) * cell)};
  size_ = {static_cast<float>(bounds.columns) * cell, static_cast<float>(bounds.rows) * cell};
  view_ = std::clamp(std::max(size_.x, size_.y) / 2.0F, MinView, MaxView);
  picture_ = host_->gfx->texture_create(
      host_->user, static_cast<std::uint32_t>(bounds.columns * CellPixels),
      static_cast<std::uint32_t>(bounds.rows * CellPixels), pictureOf(grid, bounds).data());
}

bool Minimap::setMarkers(const dwe_ui_marker& player, const dwe_ui_marker* partner,
                         std::vector<dwe_ui_marker> enemies, std::vector<dwe_ui_marker> items) {
  Marks marks{
      .player = player, .partner = {}, .enemies = std::move(enemies), .items = std::move(items)};
  if (partner != nullptr) {
    marks.partner.push_back(*partner);
  }
  if (same(marks.player, marks_.player) &&
      std::ranges::equal(marks.partner, marks_.partner, same) &&
      std::ranges::equal(marks.enemies, marks_.enemies, same) &&
      std::ranges::equal(marks.items, marks_.items, same)) {
    return false;
  }
  marks_ = std::move(marks);
  return true;
}

void Minimap::marker(Mesh& mesh, Atlas& atlas, const dwe_ui_marker& mark, const Look& look,
                     Point centre, float radius) {
  Point at{(real(mark.x_q16) - real(marks_.player.x_q16)) / view_,
           (real(mark.z_q16) - real(marks_.player.z_q16)) / view_};
  const float distance = std::hypot(at.x, at.y);
  float opacity = look.opacity;
  if (distance > look.rim) {
    if (!look.pinned) {
      return;
    }
    at = {at.x * look.rim / distance, at.y * look.rim / distance};
    opacity *= 0.6F;
  }
  const float angle =
      look.turns ? std::atan2(real(mark.facing_x_q16), -real(mark.facing_z_q16)) : 0.0F;
  const Point middle{centre.x + (at.x * radius), centre.y + (at.y * radius)};
  const float half = look.size / 2.0F;
  std::array<Point, 4> corners{Point{-half, -half}, Point{half, -half}, Point{half, half},
                               Point{-half, half}};
  for (Point& corner : corners) {
    corner = {middle.x + (corner.x * std::cos(angle)) - (corner.y * std::sin(angle)),
              middle.y + (corner.x * std::sin(angle)) + (corner.y * std::cos(angle))};
  }
  const auto draw = [&](int layer, float least, std::uint32_t colour) {
    const Slot slot =
        atlas.shape((look.shape * 2) + layer, MarkTexels, coverage(look.depth, least));
    constexpr auto Page = static_cast<float>(Atlas::PageSize);
    const Box uv{static_cast<float>(slot.x) / Page, static_cast<float>(slot.y) / Page,
                 static_cast<float>(slot.x + slot.width) / Page,
                 static_cast<float>(slot.y + slot.height) / Page};
    mesh.usePage(slot.page);
    mesh.shape(corners,
               {Point{uv.left, uv.top}, Point{uv.right, uv.top}, Point{uv.right, uv.bottom},
                Point{uv.left, uv.bottom}},
               faded(colour, opacity));
  };
  draw(0, 0.0F, OutlineColour);
  draw(1, look.outline, look.colour);
}

void Minimap::draw(Mesh& mesh, Atlas& atlas, const Box& box, float unit, float opacity) {
  const Point centre{(box.left + box.right) / 2.0F, (box.top + box.bottom) / 2.0F};
  const float radius = std::min(box.right - box.left, box.bottom - box.top) / 2.0F;
  const Slot solid = atlas.solid();
  const Point full{(static_cast<float>(solid.x) + 1.5F) / Atlas::PageSize,
                   (static_cast<float>(solid.y) + 1.5F) / Atlas::PageSize};
  const std::vector<Point> rim = circle(centre, radius);
  std::vector<Point> points{centre};
  points.insert(points.end(), rim.begin(), rim.end());
  mesh.usePage(solid.page);
  mesh.fan(points, std::vector<Point>(points.size(), full),
           std::vector<Colour>(points.size(), faded(DiscColour, opacity)));
  if (picture_ != 0) {
    const Point player{(real(marks_.player.x_q16) - origin_.x) / size_.x,
                       (real(marks_.player.z_q16) - origin_.y) / size_.y};
    std::vector<Point> uv;
    uv.reserve(points.size());
    for (const Point& point : points) {
      uv.push_back({player.x + ((point.x - centre.x) / radius * view_ / size_.x),
                    player.y + ((point.y - centre.y) / radius * view_ / size_.y)});
    }
    mesh.useTexture(picture_);
    mesh.fan(points, uv, std::vector<Colour>(points.size(), faded(0xFFFFFFFF, opacity)));
  }
  const float ring = std::max(1.0F, std::round(RingWidth * unit));
  const auto band = [&](float inner, std::uint32_t innerColour, float outer,
                        std::uint32_t outerColour) {
    mesh.usePage(solid.page);
    mesh.strip(circle(centre, radius + inner), faded(innerColour, opacity),
               circle(centre, radius + outer), faded(outerColour, opacity), full);
  };
  band(-ShadeWidth * unit, ShadeColour & 0xFFFFFF00U, 0.0F, ShadeColour);
  band(0.0F, RingColour, ring, RingColour);
  band(ring, GlowColour, ring + (GlowWidth * unit), GlowColour & 0xFFFFFF00U);
  if (picture_ == 0) {
    return;
  }
  for (const dwe_ui_marker& item : marks_.items) {
    marker(mesh, atlas, item,
           {2, diamondDepth, 0.2F, 11.0F * unit, 0x8DFF7AFF, 0.92F, false, false, opacity}, centre,
           radius);
  }
  for (const dwe_ui_marker& enemy : marks_.enemies) {
    marker(mesh, atlas, enemy,
           {1, dotDepth, 0.16F, 10.0F * unit, 0xFF5A36FF, 0.92F, false, false, opacity}, centre,
           radius);
  }
  for (const dwe_ui_marker& partner : marks_.partner) {
    marker(mesh, atlas, partner,
           {0, arrowDepth, 0.09F, 13.0F * unit, 0x5CC8FFFF, 0.90F, true, true, opacity}, centre,
           radius);
  }
  marker(mesh, atlas, marks_.player,
         {0, arrowDepth, 0.09F, 18.0F * unit, 0xFFC14DFF, 1.0F, true, true, opacity}, centre,
         radius);
}

} // namespace dw_ui_modern
