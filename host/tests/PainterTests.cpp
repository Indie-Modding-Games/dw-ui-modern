#include <doctest/doctest.h>

#include <array>
#include <vector>

#include "Painter.hpp"

namespace dw_ui_modern {
namespace {

// A host that keeps the triangles it is given.
struct Canvas {
  std::vector<std::vector<dwe_ui_vertex>> geometries;
  int textures = 0;
  int alive = 0;
  dwe_ui_host_gfx gfx{};
  dwe_ui_host host{};

  Canvas() {
    gfx.size = sizeof(gfx);
    gfx.texture_create = [](void* user, std::uint32_t, std::uint32_t,
                            const std::uint8_t*) -> dwe_ui_tex {
      auto& self = *static_cast<Canvas*>(user);
      ++self.alive;
      return static_cast<dwe_ui_tex>(++self.textures);
    };
    gfx.texture_destroy = [](void* user, dwe_ui_tex) { --static_cast<Canvas*>(user)->alive; };
    gfx.geometry_create = [](void* user, const dwe_ui_vertex* vertices, std::uint32_t count,
                             const std::int32_t*, std::uint32_t) -> dwe_ui_geom {
      auto& self = *static_cast<Canvas*>(user);
      ++self.alive;
      self.geometries.emplace_back(vertices, vertices + count);
      return static_cast<dwe_ui_geom>(self.geometries.size());
    };
    gfx.geometry_release = [](void* user, dwe_ui_geom) { --static_cast<Canvas*>(user)->alive; };
    host.size = sizeof(host);
    host.user = this;
    host.gfx = &gfx;
  }
};

OrionDrawItem box(std::array<float, 4> rect, std::array<float, 4> colour) {
  OrionDrawItem item{};
  item.kind = ORION_DRAW_KIND_RECT;
  std::ranges::copy(rect, item.rect);
  std::ranges::copy(colour, item.color);
  std::ranges::copy(std::array{0.0F, 0.0F, 640.0F, 480.0F}, item.clip);
  return item;
}

TEST_CASE("boxes of one page are one draw, in premultiplied colours") {
  Canvas canvas;
  {
    Painter painter{canvas.host};
    const std::array items{box({10, 10, 100, 20}, {1.0F, 0.5F, 0.0F, 0.5F}),
                           box({10, 40, 100, 20}, {1.0F, 1.0F, 1.0F, 1.0F})};
    painter.paint(items, 1.0F);
    REQUIRE(painter.draws().size() == 1);
    REQUIRE(canvas.geometries.size() == 1);
    const std::vector<dwe_ui_vertex>& made = canvas.geometries.front();
    REQUIRE(made.size() == 8);
    CHECK(made.front().rgba[0] == 128);
    CHECK(made.front().rgba[1] == 64);
    CHECK(made.front().rgba[3] == 128);
  }
  CHECK(canvas.alive == 0);
}

TEST_CASE("a box is cut by its clip") {
  Canvas canvas;
  Painter painter{canvas.host};
  OrionDrawItem item = box({10, 10, 100, 20}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.clip[2] = 50.0F;
  painter.paint(std::array{item}, 1.0F);
  REQUIRE(canvas.geometries.size() == 1);
  CHECK(std::ranges::max(canvas.geometries.front(), {}, &dwe_ui_vertex::x).x == 50.0F);
}

TEST_CASE("a glyph the runtime handed out once is drawn in every later frame") {
  Canvas canvas;
  Painter painter{canvas.host};
  const std::vector<std::uint8_t> alpha(12 * 9, 255);
  OrionGlyphUpload upload{};
  upload.key = {.font = 0, .glyph = 7, .size = 16};
  upload.width = 9;
  upload.height = 12;
  upload.alpha = alpha.data();
  painter.addGlyphs({&upload, 1});
  OrionDrawItem item = box({5, 5, 9, 12}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.kind = ORION_DRAW_KIND_GLYPH;
  item.glyph = upload.key;
  painter.paint(std::array{item}, 1.0F);
  painter.paint(std::array{item}, 1.0F);
  CHECK(canvas.geometries.size() == 2);
  CHECK(painter.draws().size() == 1);
  CHECK(canvas.textures == 1);
}

} // namespace
} // namespace dw_ui_modern
