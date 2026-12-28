#pragma once

#include <dwe_ui_backend.h>

#include <array>
#include <cstddef>
#include <cstdint>
#include <optional>
#include <vector>

#include "Atlas.hpp"

namespace dw_ui_modern {

// Straight alpha, from 0 to 1.
using Colour = std::array<float, 4>;

[[nodiscard]] constexpr Colour colourOf(std::uint32_t rgba) {
  return {
      static_cast<float>(rgba >> 24U) / 255.0F, static_cast<float>((rgba >> 16U) & 255U) / 255.0F,
      static_cast<float>((rgba >> 8U) & 255U) / 255.0F, static_cast<float>(rgba & 255U) / 255.0F};
}

struct Box {
  float left = 0.0F;
  float top = 0.0F;
  float right = 0.0F;
  float bottom = 0.0F;
};

struct Point {
  float x = 0.0F;
  float y = 0.0F;
};

// Where a turned shape goes: `a, b, c, d, e, f` of the CSS `matrix()`, and what is seen of it.
struct Turn {
  std::array<float, 6> matrix{};
  Box seen;
};

// The triangles of a frame, in runs of one texture each.
class Mesh {
public:
  explicit Mesh(const dwe_ui_host& host) : host_{&host} {}
  Mesh(const Mesh&) = delete;
  Mesh& operator=(const Mesh&) = delete;
  Mesh(Mesh&&) = delete;
  Mesh& operator=(Mesh&&) = delete;
  ~Mesh();

  void clear();
  // The texture of what comes next: a page of the atlas, or a texture of its own.
  void usePage(std::uint32_t page);
  void useTexture(dwe_ui_tex texture, bool sharp = false);
  // The quads that come next are turned like this, until it is cleared.
  void setTurn(const std::optional<Turn>& turn) { turn_ = turn; }
  void quad(const Box& box, const Box& uv, const Colour& colour, const Box& clip);
  // Four corners in order round the shape.
  void shape(const std::array<Point, 4>& corners, const std::array<Point, 4>& uv,
             const Colour& colour);
  // A fan round the first point, each point with its own colour.
  void fan(const std::vector<Point>& points, const std::vector<Point>& uv,
           const std::vector<Colour>& colours);
  // Quads between lines of `across` points each, one line after another.
  void lattice(const std::vector<Point>& points, const std::vector<Colour>& colours,
               std::size_t across, Point uv);

  // Makes the draws of what was added; they stay until the next build.
  void build(const Atlas& atlas);
  [[nodiscard]] const std::vector<dwe_ui_draw>& draws() const { return draws_; }

private:
  struct Run {
    bool atlas = false;
    std::uint32_t texture = 0;
    // Its texels are flat squares.
    bool sharp = false;
    std::vector<dwe_ui_vertex> vertices;
    std::vector<std::int32_t> indices;
  };

  void use(bool atlas, std::uint32_t texture, bool sharp);
  void release();
  void vertex(Point at, Point uv, const Colour& colour);

  const dwe_ui_host* host_;
  std::optional<Turn> turn_;
  std::vector<Run> runs_;
  std::vector<dwe_ui_draw> draws_;
};

} // namespace dw_ui_modern
