#pragma once

#include <cstdint>
#include <string_view>

namespace dw_ui_modern {

// Monitor: the menus grow in half steps, so a large screen leaves room around them. Window: the
// 960x720 design fills the window, as phones, tablets and the screens drawn whole need.
enum class Fit : std::uint8_t { Monitor, Window };

// The one that this computer or phone gives the menus.
[[nodiscard]] Fit menuFit();

// Whether a screen of the contract is drawn for the whole window.
[[nodiscard]] bool fillsWindow(std::string_view screen);

// The pixels of a logical one. A window narrower than 4:3 widens the design, up to 1280 at 1:1.
[[nodiscard]] float unitOf(int width, int height, float scale, Fit fit);

} // namespace dw_ui_modern
