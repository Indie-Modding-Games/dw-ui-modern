#pragma once

#include <cstdint>
#include <stop_token>

#include "MapGround.hpp"

namespace dw_ui_modern {

// Colours are straight RGBA; the strengths go from 0 to 1.
struct GroundStyle {
  std::uint32_t floor = 0;
  std::uint32_t edge = 0;
  std::uint32_t exit = 0;
  // How much of the map's picture shows on the ground, and round it.
  float picture = 0.0F;
  float around = 0.0F;
  // What its brightness is multiplied by round the ground, and on it.
  float dim = 0.0F;
  float gain = 1.0F;

  bool operator==(const GroundStyle&) const = default;
};

// The stage's part of the grid with a smooth outline, in premultiplied colours. It takes longer
// than a frame on a phone: made on a thread, it gives up, with no image, when asked to stop.
[[nodiscard]] Image paintGround(const MapGrid& grid, const MapStage& stage,
                                const GroundStyle& style, int pixelsPerCell,
                                const std::stop_token& stop = {});

} // namespace dw_ui_modern
