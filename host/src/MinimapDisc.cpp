#include "MinimapDisc.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
#include <cstdint>
#include <functional>
#include <numbers>
#include <vector>

namespace dw_ui_modern {
namespace {

constexpr int Segments = 96;
constexpr float FullTurn = 360.0F;
// The degrees open at each side of the bottom of the day's arc.
constexpr float DayGap = 48.0F;

struct SkyHour {
  float hour = 0.0F;
  std::uint32_t colour = 0;
};
constexpr std::array<SkyHour, 9> Sky{
    SkyHour{0.0F, 0x1C2A5EFF},  SkyHour{4.5F, 0x2B3F86FF},  SkyHour{6.0F, 0xE58A4AFF},
    SkyHour{8.0F, 0x7CC7F2FF},  SkyHour{12.0F, 0xA8E2FFFF}, SkyHour{16.0F, 0x7CC7F2FF},
    SkyHour{18.0F, 0xEE8A45FF}, SkyHour{20.0F, 0x3A3F86FF}, SkyHour{24.0F, 0x1C2A5EFF}};

// Clockwise from the top.
Point around(const Disc& disc, float degrees, float radius) {
  const float angle = degrees * std::numbers::pi_v<float> / 180.0F;
  return {disc.centre.x + (radius * std::sin(angle)), disc.centre.y - (radius * std::cos(angle))};
}

Colour skyAt(float hour) {
  const SkyHour* next =
      std::ranges::find_if(Sky.data() + 1, Sky.data() + Sky.size() - 1,
                           [hour](const SkyHour& sky) { return sky.hour > hour; });
  const SkyHour& before = *(next - 1);
  const Colour from = colourOf(before.colour);
  const Colour to = colourOf(next->colour);
  const float along = (hour - before.hour) / (next->hour - before.hour);
  Colour colour{};
  for (std::size_t part = 0; part < colour.size(); ++part) {
    colour.at(part) = std::lerp(from.at(part), to.at(part), along);
  }
  return colour;
}

// A band from one angle to another with the pixel each of its edges fades out over.
void addArc(Mesh& mesh, const Disc& disc, float inner, float outer, float from, float to,
            const std::function<Colour(float)>& colourAt, Point texel) {
  const float first = disc.radius + inner;
  const float last = disc.radius + outer;
  const std::array<float, 4> radii{first - 1.0F, first, last, last + 1.0F};
  const int steps = static_cast<int>(std::ceil((to - from) * Segments / FullTurn));
  std::vector<Point> points;
  std::vector<Colour> colours;
  for (int step = 0; step <= steps; ++step) {
    const float along = static_cast<float>(step) / static_cast<float>(steps);
    const Colour colour = colourAt(along);
    const Colour clear{colour[0], colour[1], colour[2], 0.0F};
    for (std::size_t ring = 0; ring < radii.size(); ++ring) {
      points.push_back(around(disc, std::lerp(from, to, along), radii.at(ring)));
      colours.push_back(ring == 0 || ring + 1 == radii.size() ? clear : colour);
    }
  }
  mesh.lattice(points, colours, radii.size(), texel);
}

} // namespace

void addDisc(Mesh& mesh, const Disc& disc, const Colour& colour, Point uv, Point uvRadius) {
  std::vector<Point> points{disc.centre};
  std::vector<Point> places{uv};
  for (int segment = 0; segment < Segments; ++segment) {
    const float degrees = FullTurn * static_cast<float>(segment) / Segments;
    points.push_back(around(disc, degrees, disc.radius));
    const Point way = around({}, degrees, 1.0F);
    places.push_back({uv.x + (way.x * uvRadius.x), uv.y + (way.y * uvRadius.y)});
  }
  mesh.fan(points, places, std::vector<Colour>(points.size(), colour));
}

void addBand(Mesh& mesh, const Disc& disc, float inner, float outer, const Colour& colour,
             Point texel) {
  addArc(mesh, disc, inner, outer, 0.0F, FullTurn, [&](float) { return colour; }, texel);
}

void addDay(Mesh& mesh, const Disc& disc, float inner, float outer, float opacity, Point texel) {
  const float end = (FullTurn / 2.0F) - DayGap;
  const auto colourAt = [opacity](float along) {
    Colour colour = skyAt(along * Sky.back().hour);
    colour[3] *= opacity;
    return colour;
  };
  addArc(mesh, disc, inner, outer, -end, end, colourAt, texel);
}

} // namespace dw_ui_modern
