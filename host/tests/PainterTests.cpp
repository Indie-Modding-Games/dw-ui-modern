#include <doctest/doctest.h>

#include <algorithm>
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
  int shrinking = 0;
  dwe_ui_tex lent = 0;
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
    gfx.texture_create_mipmapped = [](void* user, std::uint32_t, std::uint32_t,
                                      const std::uint8_t*) -> dwe_ui_tex {
      auto& self = *static_cast<Canvas*>(user);
      ++self.alive;
      ++self.shrinking;
      return static_cast<dwe_ui_tex>(++self.textures);
    };
    gfx.texture_destroy = [](void* user, dwe_ui_tex) { --static_cast<Canvas*>(user)->alive; };
    gfx.texture_named = [](void* user, const char*, std::uint32_t, dwe_ui_borrowed_texture* lent) {
      lent->texture = static_cast<Canvas*>(user)->lent;
      return 1;
    };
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

dwe_ui_vertex furthest(const Canvas& canvas, float dwe_ui_vertex::* along) {
  return std::ranges::max(canvas.geometries.front(), {}, along);
}

TEST_CASE("a side alone is drawn on its side only") {
  Canvas canvas;
  Painter painter{canvas.host};
  OrionDrawItem item = box({10, 10, 100, 40}, {0.0F, 0.0F, 0.0F, 0.0F});
  item.border_widths[2] = 3.0F;
  item.border_sides = 0b1111;
  std::ranges::fill(item.border_color, 1.0F);
  painter.paint(std::array{item}, 1.0F);
  REQUIRE(canvas.geometries.size() == 1);
  CHECK(furthest(canvas, &dwe_ui_vertex::y).y == 50.0F);
}

TEST_CASE("a piece of a picture keeps to its texels") {
  Canvas canvas;
  Painter painter{canvas.host};
  const std::vector<std::uint8_t> texels(std::size_t{64} * 32 * 4, 255);
  const OrionImageUpload upload{.id = 4, .width = 64, .height = 32, .rgba = texels.data()};
  OrionDrawItem item = box({0, 0, 32, 32}, {1.0F, 0.0F, 0.0F, 1.0F});
  item.kind = ORION_DRAW_KIND_IMAGE;
  item.image = 4;
  std::ranges::copy(std::array{16.0F, 0.0F, 16.0F, 16.0F}, item.source);
  painter.addImages({&upload, 1}, std::array{item});
  painter.paint(std::array{item}, 1.0F);
  REQUIRE(canvas.geometries.size() == 1);
  CHECK(canvas.geometries.front().front().u == doctest::Approx(16.5F / 64.0F));
  CHECK(furthest(canvas, &dwe_ui_vertex::u).u == doctest::Approx(31.5F / 64.0F));
  CHECK(furthest(canvas, &dwe_ui_vertex::v).v == doctest::Approx(15.5F / 32.0F));
  CHECK(furthest(canvas, &dwe_ui_vertex::x).x == 32.0F);
  CHECK(painter.draws().front().flags == 0U);
  item.pixelated = true;
  painter.paint(std::array{item}, 1.0F);
  CHECK(painter.draws().front().flags == DWE_UI_DRAW_SHARP);
  CHECK(canvas.geometries.front().front().rgba[1] == 0);
}

TEST_CASE("a picture shown whole can shrink, a sheet and pixel art keep their texels") {
  Canvas canvas;
  Painter painter{canvas.host};
  const std::vector<std::uint8_t> texels(std::size_t{64} * 32 * 4, 255);
  const OrionImageUpload upload{.id = 4, .width = 64, .height = 32, .rgba = texels.data()};
  OrionDrawItem item = box({0, 0, 16, 8}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.kind = ORION_DRAW_KIND_IMAGE;
  item.image = 4;
  std::ranges::copy(std::array{0.0F, 0.0F, 16.0F, 16.0F}, item.source);
  painter.addImages({&upload, 1}, std::array{item});
  CHECK(canvas.shrinking == 0);
  std::ranges::copy(std::array{0.0F, 0.0F, 64.0F, 32.0F}, item.source);
  item.pixelated = true;
  painter.addImages({&upload, 1}, std::array{item});
  CHECK(canvas.shrinking == 0);
  item.pixelated = false;
  painter.addImages({&upload, 1}, std::array{item});
  CHECK(canvas.shrinking == 1);
  CHECK(canvas.alive == 1);
}

TEST_CASE("the large pieces of a sheet can shrink") {
  Canvas canvas;
  Painter painter{canvas.host};
  const std::vector<std::uint8_t> texels(std::size_t{640} * 320 * 4, 255);
  const OrionImageUpload upload{.id = 4, .width = 640, .height = 320, .rgba = texels.data()};
  OrionDrawItem item = box({0, 0, 20, 30}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.kind = ORION_DRAW_KIND_IMAGE;
  item.image = 4;
  std::ranges::copy(std::array{0.0F, 0.0F, 200.0F, 300.0F}, item.source);
  painter.addImages({&upload, 1}, std::array{item});
  CHECK(canvas.shrinking == 1);
}

TEST_CASE("a picture that first shows small, or not at all, shrinks once it shows large") {
  Canvas canvas;
  Painter painter{canvas.host};
  const std::vector<std::uint8_t> texels(std::size_t{640} * 320 * 4, 255);
  const OrionImageUpload upload{.id = 4, .width = 640, .height = 320, .rgba = texels.data()};
  painter.addImages({&upload, 1}, {});
  CHECK(canvas.textures == 0);
  OrionDrawItem item = box({0, 0, 20, 30}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.kind = ORION_DRAW_KIND_IMAGE;
  item.image = 4;
  std::ranges::copy(std::array{0.0F, 0.0F, 40.0F, 60.0F}, item.source);
  painter.addImages({}, std::array{item});
  CHECK(canvas.textures == 1);
  CHECK(canvas.shrinking == 0);
  std::ranges::copy(std::array{0.0F, 0.0F, 200.0F, 300.0F}, item.source);
  painter.addImages({}, std::array{item});
  painter.addImages({}, std::array{item});
  CHECK(canvas.shrinking == 1);
  CHECK(canvas.textures == 2);
  CHECK(canvas.alive == 1);
}

TEST_CASE("a lent picture shows once the game lends it") {
  Canvas canvas;
  Painter painter{canvas.host};
  painter.setLentImage(4, "runtime/figure");
  OrionDrawItem item = box({0, 0, 60, 60}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.kind = ORION_DRAW_KIND_IMAGE;
  item.image = 4;
  CHECK_FALSE(painter.takeLent());
  painter.paint(std::array{item}, 1.0F);
  CHECK(painter.draws().empty());
  canvas.lent = 99;
  CHECK(painter.takeLent());
  painter.paint(std::array{item}, 1.0F);
  REQUIRE(painter.draws().size() == 1);
  CHECK(painter.draws().front().tex == 99);
}

TEST_CASE("a turned box is cut by what is seen of it") {
  Canvas canvas;
  Painter painter{canvas.host};
  OrionDrawItem item = box({0, 0, 40, 10}, {1.0F, 1.0F, 1.0F, 1.0F});
  item.turned = true;
  std::ranges::copy(std::array{0.0F, 1.0F, -1.0F, 0.0F, 100.0F, 100.0F}, item.matrix);
  std::ranges::copy(std::array{0.0F, 0.0F, 640.0F, 120.0F}, item.screen_clip);
  painter.paint(std::array{item}, 1.0F);
  REQUIRE(canvas.geometries.size() == 1);
  CHECK(furthest(canvas, &dwe_ui_vertex::x).x == doctest::Approx(100.0F));
  CHECK(furthest(canvas, &dwe_ui_vertex::y).y == doctest::Approx(120.0F));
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
