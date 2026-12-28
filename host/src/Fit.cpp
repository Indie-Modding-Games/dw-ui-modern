#include "Fit.hpp"

#include <algorithm>
#include <array>
#include <cmath>

namespace dw_ui_modern {
namespace {

#ifdef __ANDROID__
constexpr Fit MenuFit = Fit::Window;
#else
constexpr Fit MenuFit = Fit::Monitor;
#endif

constexpr auto WholeScreens = std::to_array<std::string_view>(
    {"battle",          "card_deck",           "card_duel",        "card_duel_hub",
     "card_market",     "coop_battle",         "coop_duel",        "curling_hud",
     "fishing_hud",     "main_menu",           "naming_box",       "new_game_mode",
     "new_game_rules",  "new_game_randomizer", "online_hub",       "online_profile",
     "online_room",     "online_rooms",        "save_slots",       "skin_picker",
     "software_notice", "tournament_bracket",  "tournament_match", "versus",
     "world_map"});

float monitorUnit(float height) {
  constexpr float Lines = 960.0F;
  constexpr float Step = 0.5F;
  return std::max(std::floor(height / Lines / Step) * Step, 1.0F);
}

} // namespace

Fit menuFit() {
  return MenuFit;
}

bool fillsWindow(std::string_view screen) {
  return std::ranges::contains(WholeScreens, screen);
}

float unitOf(int width, int height, float scale, Fit fit) {
  constexpr float Width = 960.0F;
  constexpr float Height = 720.0F;
  constexpr float Narrowest = 0.75F;
  const float across = static_cast<float>(width);
  const float down = static_cast<float>(std::max(height, 1));
  const float fullness = std::clamp(
      Narrowest + ((across / down - 1.0F) * (1.0F - Narrowest) / (Width / Height - 1.0F)),
      Narrowest, 1.0F);
  const float whole = std::clamp(std::min(down / Height, across / Width) * fullness, 0.5F, 8.0F);
  return (fit == Fit::Monitor ? std::min(whole, monitorUnit(down)) : whole) * scale;
}

} // namespace dw_ui_modern
