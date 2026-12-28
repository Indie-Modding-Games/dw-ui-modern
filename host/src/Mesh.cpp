#include "Mesh.hpp"

#include <algorithm>
#include <cmath>

namespace dw_ui_modern {
namespace {

std::uint8_t byteOf(float part) {
  return static_cast<std::uint8_t>(std::lround(std::clamp(part, 0.0F, 1.0F) * 255.0F));
}

struct Placed {
  Point at;
  Point uv;
};

Point between(Point from, Point to, float part) {
  return {from.x + ((to.x - from.x) * part), from.y + ((to.y - from.y) * part)};
}

// The part of a convex shape where `inside` is not negative; it is linear along every edge.
template <class Inside>
std::vector<Placed> cut(const std::vector<Placed>& shape, Inside inside) {
  std::vector<Placed> kept;
  for (std::size_t at = 0; at < shape.size(); ++at) {
    const Placed& here = shape[at];
    const Placed& next = shape[(at + 1) % shape.size()];
    const float from = inside(here.at);
    const float to = inside(next.at);
    if (from >= 0.0F) {
      kept.push_back(here);
    }
    if ((from >= 0.0F) != (to >= 0.0F)) {
      const float part = from / (from - to);
      kept.push_back({between(here.at, next.at, part), between(here.uv, next.uv, part)});
    }
  }
  return kept;
}

std::vector<Placed> turned(const std::array<Point, 4>& corners, const std::array<Point, 4>& uv,
                           const Turn& turn) {
  const auto& [a, b, c, d, e, f] = turn.matrix;
  std::vector<Placed> shape;
  for (std::size_t at = 0; at < corners.size(); ++at) {
    const auto [x, y] = corners[at];
    shape.push_back({{(a * x) + (c * y) + e, (b * x) + (d * y) + f}, uv[at]});
  }
  shape = cut(shape, [&turn](Point at) { return at.x - turn.seen.left; });
  shape = cut(shape, [&turn](Point at) { return turn.seen.right - at.x; });
  shape = cut(shape, [&turn](Point at) { return at.y - turn.seen.top; });
  return cut(shape, [&turn](Point at) { return turn.seen.bottom - at.y; });
}

} // namespace

Mesh::~Mesh() {
  release();
}

void Mesh::release() {
  for (const dwe_ui_draw& draw : draws_) {
    host_->gfx->geometry_release(host_->user, draw.geom);
  }
  draws_.clear();
}

void Mesh::clear() {
  runs_.clear();
}

void Mesh::use(bool atlas, std::uint32_t texture, bool sharp) {
  if (runs_.empty() || runs_.back().atlas != atlas || runs_.back().texture != texture ||
      runs_.back().sharp != sharp) {
    runs_.push_back(
        {.atlas = atlas, .texture = texture, .sharp = sharp, .vertices = {}, .indices = {}});
  }
}

void Mesh::usePage(std::uint32_t page) {
  use(true, page, false);
}

void Mesh::useTexture(dwe_ui_tex texture, bool sharp) {
  use(false, texture, sharp);
}

void Mesh::vertex(Point at, Point uv, const Colour& colour) {
  runs_.back().vertices.push_back(
      {.x = at.x,
       .y = at.y,
       .rgba = {byteOf(colour[0] * colour[3]), byteOf(colour[1] * colour[3]),
                byteOf(colour[2] * colour[3]), byteOf(colour[3])},
       .u = uv.x,
       .v = uv.y});
}

void Mesh::quad(const Box& box, const Box& uv, const Colour& colour, const Box& clip) {
  const Box within{.left = std::max(box.left, clip.left),
                   .top = std::max(box.top, clip.top),
                   .right = std::min(box.right, clip.right),
                   .bottom = std::min(box.bottom, clip.bottom)};
  if (within.left >= within.right || within.top >= within.bottom || colour[3] <= 0.0F) {
    return;
  }
  const auto along = [](float at, float from, float to, float uvFrom, float uvTo) {
    return uvFrom + ((at - from) / (to - from) * (uvTo - uvFrom));
  };
  const float u0 = along(within.left, box.left, box.right, uv.left, uv.right);
  const float u1 = along(within.right, box.left, box.right, uv.left, uv.right);
  const float v0 = along(within.top, box.top, box.bottom, uv.top, uv.bottom);
  const float v1 = along(within.bottom, box.top, box.bottom, uv.top, uv.bottom);
  const std::array<Point, 4> corners{{{within.left, within.top},
                                      {within.right, within.top},
                                      {within.right, within.bottom},
                                      {within.left, within.bottom}}};
  const std::array<Point, 4> texels{{{u0, v0}, {u1, v0}, {u1, v1}, {u0, v1}}};
  if (!turn_) {
    shape(corners, texels, colour);
    return;
  }
  Run& run = runs_.back();
  const auto first = static_cast<std::int32_t>(run.vertices.size());
  const std::vector<Placed> seen = turned(corners, texels, *turn_);
  for (const Placed& corner : seen) {
    vertex(corner.at, corner.uv, colour);
  }
  for (std::int32_t at = 2; at < static_cast<std::int32_t>(seen.size()); ++at) {
    run.indices.insert(run.indices.end(), {first, first + at - 1, first + at});
  }
}

void Mesh::shape(const std::array<Point, 4>& corners, const std::array<Point, 4>& uv,
                 const Colour& colour) {
  Run& run = runs_.back();
  const auto first = static_cast<std::int32_t>(run.vertices.size());
  for (std::size_t at = 0; at < corners.size(); ++at) {
    vertex(corners[at], uv[at], colour);
  }
  for (const std::int32_t index : {0, 1, 2, 0, 2, 3}) {
    run.indices.push_back(first + index);
  }
}

void Mesh::fan(const std::vector<Point>& points, const std::vector<Point>& uv,
               const std::vector<Colour>& colours) {
  Run& run = runs_.back();
  const auto first = static_cast<std::int32_t>(run.vertices.size());
  const auto count = static_cast<std::int32_t>(points.size());
  for (std::size_t at = 0; at < points.size(); ++at) {
    vertex(points[at], uv[at], colours[at]);
  }
  for (std::int32_t at = 1; at < count; ++at) {
    const std::int32_t next = at + 1 < count ? at + 1 : 1;
    run.indices.insert(run.indices.end(), {first, first + at, first + next});
  }
}

void Mesh::lattice(const std::vector<Point>& points, const std::vector<Colour>& colours,
                   std::size_t across, Point uv) {
  Run& run = runs_.back();
  const auto first = static_cast<std::int32_t>(run.vertices.size());
  const auto line = static_cast<std::int32_t>(across);
  const auto count = static_cast<std::int32_t>(points.size());
  for (std::size_t at = 0; at < points.size(); ++at) {
    vertex(points[at], uv, colours[at]);
  }
  for (std::int32_t at = 0; at + line < count; ++at) {
    if ((at + 1) % line != 0) {
      const std::int32_t here = first + at;
      const std::int32_t next = here + line;
      run.indices.insert(run.indices.end(), {here, here + 1, next + 1, here, next + 1, next});
    }
  }
}

void Mesh::build(const Atlas& atlas) {
  release();
  for (const Run& run : runs_) {
    if (run.indices.empty()) {
      continue;
    }
    const dwe_ui_geom geometry = host_->gfx->geometry_create(
        host_->user, run.vertices.data(), static_cast<std::uint32_t>(run.vertices.size()),
        run.indices.data(), static_cast<std::uint32_t>(run.indices.size()));
    if (geometry != 0) {
      draws_.push_back({.geom = geometry,
                        .tex = run.atlas ? atlas.texture(run.texture) : run.texture,
                        .translate = {0.0F, 0.0F},
                        .affine = {1.0F, 0.0F, 0.0F, 1.0F, 0.0F, 0.0F},
                        .scissor = {0, 0, 0, 0},
                        .flags = run.sharp ? static_cast<std::uint32_t>(DWE_UI_DRAW_SHARP) : 0U,
                        .xform4 = nullptr});
    }
  }
}

} // namespace dw_ui_modern
