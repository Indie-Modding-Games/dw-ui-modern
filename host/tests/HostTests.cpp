#include <LogRing.hpp>

#include <algorithm>
#include <string>
#include <variant>

#include "OrionUi.hpp"
#include "ProbeBundle.hpp"

namespace dw_ui_modern {
namespace {

std::vector<std::string> saidBy(const std::vector<ui::UiCommand>& commands) {
  std::vector<std::string> said;
  for (const ui::UiCommand& command : commands) {
    REQUIRE(command.name == "bird_action");
    const auto* text = std::get_if<std::string>(&command.value);
    REQUIRE(text != nullptr);
    said.push_back(*text);
  }
  return said;
}

TEST_CASE("the Orion backend sends back a contract setting as a contract command") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  made->update();
  static_cast<void>(made->takeCommands());

  made->setSetting("bird.speaker", std::string{"carrier"});
  made->update();
  CHECK(saidBy(made->takeCommands()) == std::vector<std::string>{"carrier"});
}

TEST_CASE("the Orion backend answers its UI within the same frame") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  made->update();
  const std::vector<std::string> said = saidBy(made->takeCommands());
  REQUIRE(said.size() == 1);
  CHECK(said.front().starts_with("true ["));
}

TEST_CASE("the steps of the player reach the UI while a window is open") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  Played played{*made};
  played.frame();
  static_cast<void>(made->takeCommands());

  played.push(platform::GamepadAxis::LeftY, 1.0F);
  CHECK(made->takeCommands().empty());
  CHECK_FALSE(made->capturesInput());

  made->show("pause_menu", true);
  played.push(platform::GamepadAxis::LeftY, 1.0F);
  played.press(platform::GamepadButton::East);
  CHECK(saidBy(made->takeCommands()) == std::vector<std::string>{"down", "cancel"});
  CHECK(made->isVisible("pause_menu"));
  CHECK(made->takeCues() == std::vector<ui::UiCue>{ui::UiCue::Cancel});
}

TEST_CASE("the player chooses a skin, and one of the classic UI is taken") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  made->update();
  static_cast<void>(made->takeCommands());
  CHECK(made->offeredSkins() == std::vector<std::string>{"pixel", "devvago"});

  REQUIRE(made->setSkin("devvago"));
  made->update();
  CHECK(saidBy(made->takeCommands()) == std::vector<std::string>{"devvago"});
  REQUIRE(made->setSkin("original"));
  made->update();
  CHECK(saidBy(made->takeCommands()) == std::vector<std::string>{"original"});
  CHECK_FALSE(made->setSkin("nothing"));
}

TEST_CASE("the keys of the card duel and of the map reach the UI by their names") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  Played played{*made};
  made->show("pause_menu", true);
  played.frame();
  static_cast<void>(made->takeCommands());

  played.press(platform::GamepadButton::West);
  CHECK(std::ranges::contains(saidBy(made->takeCommands()), "card_look"));
}

TEST_CASE("a prompt says how the player's pad marks its button, and its drawing is a picture") {
  struct Marked {
    platform::GamepadFamily family;
    std::string_view face;
    std::string_view symbol;
  };
  for (const Marked& pad :
       {Marked{platform::GamepadFamily::Xbox, R"("face":"letters")", R"("symbol":"A")"},
        Marked{platform::GamepadFamily::PlayStation, R"("face":"shapes")", R"("symbol":"@cross")"},
        Marked{platform::GamepadFamily::Generic, R"("face":"positions")",
               R"("symbol":"@south")"}}) {
    CAPTURE(pad.symbol);
    const ProbePacks probe;
    const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
    Played played{*made, pad.family};
    played.press(platform::GamepadButton::South);
    static_cast<void>(made->takeCommands());

    made->setSetting("bird.speaker", std::string{"prompt:confirm"});
    played.frame();
    const std::vector<std::string> said = saidBy(made->takeCommands());
    REQUIRE(said.size() == 1);
    CHECK(said.front().contains(R"("kind":"face")"));
    CHECK(said.front().contains(pad.face));
    CHECK(said.front().contains(pad.symbol));
    CHECK(said.front().contains(R"("position":"south")"));
  }

  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  made->update();
  static_cast<void>(made->takeCommands());
  made->setSetting("bird.speaker", std::string{"image:glyph/modern/@cross"});
  made->update();
  const std::vector<std::string> said = saidBy(made->takeCommands());
  REQUIRE(said.size() == 1);
  CHECK(said.front().contains(R"("width":64)"));
}

TEST_CASE("the UI knows when the player changes the controls") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  Played played{*made};
  played.frame();
  static_cast<void>(made->takeCommands());

  played.changeControls();
  const std::vector<std::string> said = saidBy(made->takeCommands());
  REQUIRE(said.size() == 1);
  CHECK(said.front().ends_with("/1"));
  played.frame();
  CHECK(made->takeCommands().empty());
}

TEST_CASE("the page a menu opens on reaches the UI though the game empties it right after") {
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  made->update();
  static_cast<void>(made->takeCommands());

  made->setSetting("pause_menu.start_page", std::string{"options"});
  made->show("pause_menu", true);
  made->setSetting("pause_menu.start_page", std::string{});
  made->update();
  CHECK(saidBy(made->takeCommands()) == std::vector<std::string>{"options"});

  made->hide("pause_menu");
  made->update();
  made->show("pause_menu", true);
  made->update();
  CHECK(made->takeCommands().empty());
}

TEST_CASE("a screen the UI does not have shows nothing, says so once and closes with cancel") {
  const auto log = dwe::core::keepLogTail(64);
  const auto warnings = [&log] {
    return std::ranges::count_if(
        log->lines(), [](const std::string& line) { return line.contains("no screen world_map"); });
  };
  const ProbePacks probe;
  const std::unique_ptr<ui::Ui> made = openOrion(probe.packs());
  Played played{*made};
  played.frame();
  for (int times = 0; times < 2; ++times) {
    made->show("world_map", true);
    played.frame();
    CHECK(made->hasModal());
    played.press(platform::GamepadButton::East);
    CHECK_FALSE(made->hasModal());
  }
  CHECK(warnings() == 1);
}

TEST_CASE("a pack without the UI's files gives no backend and says why") {
  const dwe::test_support::StandInBasePacks packs{DWE_GAME_PACK};
  const auto made = ui::createUi(dwe::contract::descOver(packs.files()),
                                 ui::tableBackend(&dwe_ui_backend_entry_orion, {},
                                                  {.choice = "orion", .folder = "ui/addons/none"}));
  REQUIRE_FALSE(made.has_value());
  CHECK(made.error().message.contains("ui/addons/none/app/ holds no UI"));
}

} // namespace
} // namespace dw_ui_modern
