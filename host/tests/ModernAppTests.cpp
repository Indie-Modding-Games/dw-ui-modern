#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>

#include "OrionUi.hpp"

namespace dw_ui_modern {
namespace {

using platform::GamepadAxis;
using platform::GamepadButton;

std::string appFile(std::string_view name) {
  std::ifstream in{std::filesystem::path{DW_UI_MODERN_APP} / name, std::ios::binary};
  REQUIRE_MESSAGE(in.good(), "run tools/build-app.sh");
  return {std::istreambuf_iterator{in}, {}};
}

// The packs with the UI as tools/build-app.sh makes it.
class AppPacks {
public:
  [[nodiscard]] const dwe::test_support::StandInBasePacks& packs() const { return packs_; }

private:
  std::string manifest_ = appFile("orion.json");
  std::string app_ = appFile("app.js");
  std::string font_ = appFile("fonts/noto_sans.ttf");
  std::string bold_ = appFile("fonts/noto_sans_bold.ttf");
  dwe::test_support::StandInBasePacks packs_{
      DWE_GAME_PACK,
      {{"ui/addons/modern/app/orion.json", manifest_},
       {"ui/addons/modern/app/app.js", app_},
       {"ui/addons/modern/app/fonts/noto_sans.ttf", font_},
       {"ui/addons/modern/app/fonts/noto_sans_bold.ttf", bold_}}};
};

struct AppUi {
  AppPacks app;
  std::unique_ptr<ui::Ui> ui = openOrion(app.packs());
  Played played{*ui};
};

TEST_CASE("the title starts on a new game and its rows wrap") {
  AppUi on;
  on.ui->show("main_menu", true);
  on.played.frame();
  CHECK_FALSE(on.ui->elementText("main_menu", "play").empty());
  REQUIRE(on.ui->elementRect("main_menu", "play").has_value());

  on.played.push(GamepadAxis::LeftY, -1.0F);
  CHECK(on.ui->takeCues() == std::vector<ui::UiCue>{ui::UiCue::Move});
  on.played.press(GamepadButton::South);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"quit"});
}

TEST_CASE("the title goes to the game with the row the player confirms") {
  AppUi on;
  on.ui->show("main_menu", true);
  on.played.frame();
  on.played.press(GamepadButton::South);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"play"});
  CHECK_FALSE(on.ui->isVisible("main_menu"));
}

TEST_CASE("the title continues only with a save") {
  AppUi on;
  on.ui->setSetting("save.can_continue", true);
  on.ui->show("main_menu", true);
  on.played.frame();
  on.played.push(GamepadAxis::LeftY, 1.0F);
  on.played.press(GamepadButton::South);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"continue"});
}

TEST_CASE("the menu step opens the pause menu and its cancel closes it") {
  AppUi on;
  on.ui->setMenuDocument("pause_menu");
  on.played.frame();
  on.played.press(GamepadButton::North);
  CHECK(on.ui->isVisible("pause_menu"));
  CHECK(on.ui->capturesInput());
  on.played.press(GamepadButton::East);
  CHECK_FALSE(on.ui->isVisible("pause_menu"));
}

TEST_CASE("the title fits in every shape of window") {
  AppUi on;
  on.ui->show("main_menu", true);
  for (const auto& [width, height] :
       {std::pair{1920, 1080}, {1440, 1080}, {2520, 1080}, {1080, 1920}}) {
    on.ui->resize(width, height);
    on.played.frame();
    const auto panel = on.ui->elementRect("main_menu", "panel");
    REQUIRE(panel.has_value());
    CHECK(panel->left >= 0.0F);
    CHECK(panel->top >= 0.0F);
    CHECK(panel->right <= static_cast<float>(width));
    CHECK(panel->bottom <= static_cast<float>(height));
  }
}

} // namespace
} // namespace dw_ui_modern
