#include "Minimap.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
#include <cstdint>
#include <utility>

#include "MinimapDisc.hpp"

namespace dw_ui_modern {
namespace {

constexpr int FewestPixels = 4;
constexpr int MostPixels = 12;
// The longest side of the ground's picture: a wide map on a large screen is painted a little
// smaller than shown.
constexpr int LongestSide = 1280;
// How far out a mark goes, in parts of the disc's radius, so it stays whole inside.
constexpr float MarkRim = 0.86F;
constexpr float PinnedOpacity = 0.7F;
constexpr std::uint32_t MarkTexels = 64;
constexpr std::uint32_t Ink = 0x0A0F18FF;
constexpr std::uint32_t White = 0xFFFFFFFF;

struct MarkLook {
  float size = 0.0F;
  std::uint32_t colour = 0;
};

MarkLook lookOf(MarkShape shape) {
  switch (shape) {
  case MarkShape::Player:
    return {19.0F, 0xFFD23CFF};
  case MarkShape::Partner:
    return {14.0F, 0x8FE0FFFF};
  case MarkShape::Enemy:
    return {14.0F, 0xFF5A3CFF};
  case MarkShape::Item:
    return {13.0F, 0x8DFF7AFF};
  case MarkShape::Talker:
    return {14.0F, White};
  case MarkShape::Shop:
    return {16.0F, 0xFFB347FF};
  case MarkShape::Door:
    return {14.0F, 0xFFB347FF};
  }
  return {};
}

float real(std::int32_t q16) {
  return static_cast<float>(q16) / 65536.0F;
}

Colour faded(std::uint32_t rgba, float opacity) {
  Colour colour = colourOf(rgba);
  colour[3] *= opacity;
  return colour;
}

MapMark markOf(MarkShape shape, const dwe_ui_marker& marker, bool pinned) {
  return {shape,
          real(marker.x_q16),
          real(marker.z_q16),
          real(marker.facing_x_q16),
          real(marker.facing_z_q16),
          pinned};
}

MarkShape shapeOf(std::uint32_t kind) {
  switch (kind) {
  case DWE_UI_MARK_SHOP:
    return MarkShape::Shop;
  case DWE_UI_MARK_DOOR:
    return MarkShape::Door;
  default:
    return MarkShape::Talker;
  }
}

MapPicture pictureOf(const dwe_ui_minimap_grid& grid) {
  MapPicture picture;
  if (grid.size > offsetof(dwe_ui_minimap_grid, picture) && grid.picture != nullptr) {
    const dwe_ui_minimap_picture& lent = *grid.picture;
    const std::size_t bytes = static_cast<std::size_t>(lent.width) * lent.height * 4U;
    picture.image = {lent.width, lent.height, {lent.rgba, lent.rgba + bytes}};
    std::ranges::copy(lent.from_grid, picture.fromGrid.begin());
  }
  return picture;
}

MapGrid gridOf(const dwe_ui_minimap_grid& grid) {
  MapGrid made{.columns = grid.columns,
               .rows = grid.rows,
               .cells = {},
               .cellSize = real(grid.cell_size_q16),
               .originX = real(grid.origin_x_q16),
               .originZ = real(grid.origin_z_q16),
               .picture = pictureOf(grid)};
  const std::size_t count =
      static_cast<std::size_t>(grid.columns) * static_cast<std::size_t>(grid.rows);
  std::ranges::transform(std::span{grid.cells, count}, std::back_inserter(made.cells),
                         [](std::uint8_t cell) { return static_cast<MapCell>(cell); });
  return made;
}

} // namespace

Minimap::~Minimap() {
  drop();
}

void Minimap::drop() {
  painter_ = {};
  work_.reset();
  style_.reset();
  if (picture_ != 0) {
    host_->gfx->texture_destroy(host_->user, std::exchange(picture_, 0));
  }
}

void Minimap::setGrid(const dwe_ui_minimap_grid& grid) {
  drop();
  grid_ = std::make_shared<const MapGrid>(groundOf(gridOf(grid)));
  stage_ = stageOf(*grid_);
}

bool Minimap::setMarkers(const dwe_ui_marker& player, const dwe_ui_marker* partner,
                         std::span<const dwe_ui_marker> enemies,
                         std::span<const dwe_ui_marker> items) {
  std::vector<MapMark> marks;
  for (const dwe_ui_marker& item : items) {
    marks.push_back(markOf(MarkShape::Item, item, false));
  }
  for (const dwe_ui_marker& enemy : enemies) {
    marks.push_back(markOf(MarkShape::Enemy, enemy, false));
  }
  if (partner != nullptr) {
    marks.push_back(markOf(MarkShape::Partner, *partner, true));
  }
  marks.push_back(markOf(MarkShape::Player, player, true));
  return std::exchange(characters_, marks) != marks;
}

void Minimap::setMarks(std::span<const dwe_ui_minimap_mark> marks) {
  places_.clear();
  for (const dwe_ui_minimap_mark& mark : marks) {
    places_.push_back(
        {.shape = shapeOf(mark.kind), .x = mark.x, .z = mark.z, .pinned = mark.pinned != 0});
  }
}

void Minimap::paint(float radius) {
  const float shown = radius * grid_->cellSize / stage_->viewRadius;
  const int side = std::max({stage_->layout.columns, stage_->layout.rows, 1});
  const int pixels =
      std::min(std::clamp(static_cast<int>(std::ceil(shown)), FewestPixels, MostPixels),
               std::max(LongestSide / side, 1));
  if (style_ == look_->ground && pixelsPerCell_ == pixels) {
    return;
  }
  style_ = look_->ground;
  pixelsPerCell_ = pixels;
  work_ = std::make_shared<Work>();
  painter_ = std::jthread{[work = work_, grid = grid_, stage = *stage_, style = *style_,
                           pixels](const std::stop_token& stop) {
    work->image = paintGround(*grid, stage, style, pixels, stop);
    work->done.store(true, std::memory_order_release);
  }};
}

bool Minimap::takePainting() {
  if (work_ == nullptr || !work_->done.load(std::memory_order_acquire)) {
    return false;
  }
  const Image image = std::move(std::exchange(work_, nullptr)->image);
  if (picture_ != 0) {
    host_->gfx->texture_destroy(host_->user, picture_);
  }
  picture_ =
      host_->gfx->texture_create(host_->user, image.width, image.height, image.pixels.data());
  return true;
}

void Minimap::ground(Mesh& mesh, Point centre, float radius, Point eye, float opacity) const {
  const auto columns = static_cast<float>(stage_->layout.columns);
  const auto rows = static_cast<float>(stage_->layout.rows);
  const float reach = stage_->viewRadius / grid_->cellSize;
  const float column =
      ((eye.x - grid_->originX) / grid_->cellSize) - static_cast<float>(stage_->layout.firstColumn);
  const float row =
      ((eye.y - grid_->originZ) / grid_->cellSize) - static_cast<float>(stage_->layout.firstRow);
  mesh.useTexture(picture_);
  addDisc(mesh, {centre, radius}, faded(White, opacity), {column / columns, row / rows},
          {reach / columns, reach / rows});
}

void Minimap::mark(Mesh& mesh, Atlas& atlas, const MapMark& mark, Point centre, float radius,
                   Point eye, float unit, float opacity) const {
  Point at{(mark.x - eye.x) / stage_->viewRadius, (mark.z - eye.y) / stage_->viewRadius};
  const float distance = std::hypot(at.x, at.y);
  if (distance > MarkRim) {
    if (!mark.pinned) {
      return;
    }
    at = {at.x * MarkRim / distance, at.y * MarkRim / distance};
    opacity *= PinnedOpacity;
  }
  const bool turns = mark.shape == MarkShape::Player || mark.shape == MarkShape::Partner;
  const float angle = turns ? std::atan2(mark.facingX, -mark.facingZ) : 0.0F;
  const Point middle{centre.x + (at.x * radius), centre.y + (at.y * radius)};
  const MarkLook look = lookOf(mark.shape);
  const float half = look.size * unit / 2.0F;
  std::array<Point, 4> corners{Point{-half, -half}, Point{half, -half}, Point{half, half},
                               Point{-half, half}};
  for (Point& corner : corners) {
    corner = {middle.x + (corner.x * std::cos(angle)) - (corner.y * std::sin(angle)),
              middle.y + (corner.x * std::sin(angle)) + (corner.y * std::cos(angle))};
  }
  for (const bool inside : {false, true}) {
    const Slot slot = atlas.shape((static_cast<int>(mark.shape) * 2) + (inside ? 1 : 0), MarkTexels,
                                  markCoverage(mark.shape, inside, MarkTexels));
    constexpr auto Page = static_cast<float>(Atlas::PageSize);
    const Box uv{static_cast<float>(slot.x) / Page, static_cast<float>(slot.y) / Page,
                 static_cast<float>(slot.x + slot.width) / Page,
                 static_cast<float>(slot.y + slot.height) / Page};
    mesh.usePage(slot.page);
    mesh.shape(corners,
               {Point{uv.left, uv.top}, Point{uv.right, uv.top}, Point{uv.right, uv.bottom},
                Point{uv.left, uv.bottom}},
               faded(inside ? look.colour : Ink, opacity));
  }
}

void Minimap::draw(Mesh& mesh, Atlas& atlas, const Box& box, float unit, float opacity) {
  const Disc disc{.centre = {(box.left + box.right) / 2.0F, (box.top + box.bottom) / 2.0F},
                  .radius = std::min(box.right - box.left, box.bottom - box.top) / 2.0F};
  const Slot solid = atlas.solid();
  const Point full{(static_cast<float>(solid.x) + 1.5F) / Atlas::PageSize,
                   (static_cast<float>(solid.y) + 1.5F) / Atlas::PageSize};
  mesh.usePage(solid.page);
  addDisc(mesh, disc, faded(look_->back, opacity), full);
  Point eye;
  if (stage_ && !characters_.empty()) {
    paint(disc.radius);
    eye = {stage_->centreX(characters_.back().x), stage_->centreZ(characters_.back().z)};
    if (picture_ != 0) {
      ground(mesh, disc.centre, disc.radius, eye, opacity);
    }
  }
  mesh.usePage(solid.page);
  for (const DiscBand& band : look_->bands) {
    if (band.outer > band.inner) {
      addBand(mesh, disc, band.inner * unit, band.outer * unit, faded(band.colour, opacity), full);
    }
  }
  addDay(mesh, disc, look_->day.inner * unit, look_->day.outer * unit, opacity, full);
  if (!stage_) {
    return;
  }
  const auto marks = [&](const std::vector<MapMark>& of, auto wanted) {
    for (const MapMark& each : of) {
      if (wanted(each.shape)) {
        mark(mesh, atlas, each, disc.centre, disc.radius, eye, unit, opacity);
      }
    }
  };
  marks(characters_, [](MarkShape shape) { return shape == MarkShape::Item; });
  for (const MarkShape place : {MarkShape::Door, MarkShape::Talker, MarkShape::Shop}) {
    marks(places_, [place](MarkShape shape) { return shape == place; });
  }
  marks(characters_, [](MarkShape shape) { return shape != MarkShape::Item; });
}

} // namespace dw_ui_modern
