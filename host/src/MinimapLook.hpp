#pragma once

#include <array>
#include <cstdint>
#include <string_view>

#include "MapPaint.hpp"

namespace dw_ui_modern {

// A ring round the minimap's disc, in logical pixels out of its rim.
struct DiscBand {
  float inner = 0.0F;
  float outer = 0.0F;
  std::uint32_t colour = 0;
};

struct MinimapLook {
  std::uint32_t back = 0;
  GroundStyle ground;
  // From the bottom up; the day's arc goes over them, as wide as it says.
  std::array<DiscBand, 3> bands{};
  DiscBand day;
};

inline constexpr MinimapLook RetroMinimap{
    .back = 0x0B1630F0,
    .ground = {.floor = 0x4D7FAEFF,
               .edge = 0xE4F6FFFF,
               .exit = 0xFFB347D0,
               .picture = 0.9F,
               .around = 0.75F,
               .dim = 0.4F,
               .gain = 0.95F},
    .bands = {DiscBand{-0.5F, 12.0F, 0x050C1AFF}, DiscBand{9.0F, 11.0F, 0xB6E4F7FF}},
    .day = {2.0F, 7.0F}};

inline constexpr MinimapLook AstraMinimap{.back = 0x04101AE8,
                                          .ground = {.floor = 0x3B7796FF,
                                                     .edge = 0xC4ECFFFF,
                                                     .exit = 0xFFB347D8,
                                                     .picture = 0.85F,
                                                     .around = 0.7F,
                                                     .dim = 0.38F,
                                                     .gain = 0.95F},
                                          .bands = {DiscBand{-0.5F, 12.0F, 0x02080EFF},
                                                    DiscBand{1.0F, 2.6F, 0x90D9FAFF},
                                                    DiscBand{9.0F, 11.0F, 0x287C9DFF}},
                                          .day = {4.0F, 8.0F}};

// The look of a skin by the name the game saves.
[[nodiscard]] constexpr const MinimapLook& minimapLookOf(std::string_view skin) {
  return skin == "devvago" || skin == "ribbon" ? AstraMinimap : RetroMinimap;
}

} // namespace dw_ui_modern
