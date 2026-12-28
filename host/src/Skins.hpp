#pragma once

#include <array>
#include <string_view>

namespace dw_ui_modern {

// The skins a player can choose, by the names the game saves; app/src/skins draws them.
inline constexpr std::string_view OfferedSkins{"pixel\ndevvago"};

// Those and the ones of the classic UI that each stands in for, so a saved choice is never refused.
inline constexpr std::array<std::string_view, 4> KnownSkins{"pixel", "devvago", "original",
                                                            "ribbon"};

} // namespace dw_ui_modern
