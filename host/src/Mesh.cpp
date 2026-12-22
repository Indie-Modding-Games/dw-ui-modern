#include "Mesh.hpp"

#include <algorithm>
#include <cmath>

namespace dw_ui_modern {
namespace {

std::uint8_t byteOf(float part) {
  return static_cast<std::uint8_t>(std::lround(std::clamp(part, 0.0F, 1.0F) * 255.0F));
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

void Mesh::use(bool atlas, std::uint32_t texture) {
  if (runs_.empty() || runs_.back().atlas != atlas || runs_.back().texture != texture) {
    runs_.push_back({.atlas = atlas, .texture = texture, .vertices = {}, .indices = {}});
  }
}

void Mesh::usePage(std::uint32_t page) {
  use(true, page);
}

void Mesh::useTexture(dwe_ui_tex texture) {
  use(false, texture);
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
  const Box cut{.left = std::max(box.left, clip.left),
                .top = std::max(box.top, clip.top),
                .right = std::min(box.right, clip.right),
                .bottom = std::min(box.bottom, clip.bottom)};
  if (cut.left >= cut.right || cut.top >= cut.bottom || colour[3] <= 0.0F) {
    return;
  }
  const auto along = [](float at, float from, float to, float uvFrom, float uvTo) {
    return uvFrom + ((at - from) / (to - from) * (uvTo - uvFrom));
  };
  const float u0 = along(cut.left, box.left, box.right, uv.left, uv.right);
  const float u1 = along(cut.right, box.left, box.right, uv.left, uv.right);
  const float v0 = along(cut.top, box.top, box.bottom, uv.top, uv.bottom);
  const float v1 = along(cut.bottom, box.top, box.bottom, uv.top, uv.bottom);
  shape({{{cut.left, cut.top},
          {cut.right, cut.top},
          {cut.right, cut.bottom},
          {cut.left, cut.bottom}}},
        {{{u0, v0}, {u1, v0}, {u1, v1}, {u0, v1}}}, colour);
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

void Mesh::strip(const std::vector<Point>& inner, const Colour& innerColour,
                 const std::vector<Point>& outer, const Colour& outerColour, Point uv) {
  Run& run = runs_.back();
  const auto first = static_cast<std::int32_t>(run.vertices.size());
  const auto count = static_cast<std::int32_t>(inner.size());
  for (std::size_t at = 0; at < inner.size(); ++at) {
    vertex(inner[at], uv, innerColour);
    vertex(outer[at], uv, outerColour);
  }
  for (std::int32_t at = 0; at < count; ++at) {
    const std::int32_t here = first + (at * 2);
    const std::int32_t next = first + (((at + 1) % count) * 2);
    run.indices.insert(run.indices.end(), {here, here + 1, next + 1, here, next + 1, next});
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
                        .flags = 0,
                        .xform4 = nullptr});
    }
  }
}

} // namespace dw_ui_modern
