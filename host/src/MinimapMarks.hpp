#pragma once

#include <cstdint>
#include <functional>

namespace dw_ui_modern {

// What the marks of the minimap are told apart by, in any colour.
enum class MarkShape : std::uint8_t {
  Player,  // an arrow pointing up
  Partner, // a drop pointing up
  Enemy,   // a horned head
  Item,    // a square on its corner
  Talker,  // a speech bubble
  Shop,    // a stall
  Door,    // an arch
};

// How much of each texel of a picture `size` wide is the mark with its outline, or only its inside.
[[nodiscard]] std::function<float(std::uint32_t, std::uint32_t)>
markCoverage(MarkShape shape, bool inside, std::uint32_t size);

} // namespace dw_ui_modern
