#include <algorithm>
#include <array>
#include <cmath>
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
  std::string pixelBody_ = appFile("fonts/pixel_body.ttf");
  std::string pixelSmall_ = appFile("fonts/pixel_small.ttf");
  std::string chinese_ = appFile("fonts/noto_sans_cjk_sc.otf");
  std::string traditional_ = appFile("fonts/noto_sans_cjk_tc.otf");
  std::string japanese_ = appFile("fonts/noto_sans_cjk_jp.otf");
  std::string korean_ = appFile("fonts/noto_sans_cjk_kr.otf");
  std::string saira_ = appFile("fonts/saira_semi_condensed_medium.ttf");
  std::string sairaBold_ = appFile("fonts/saira_semi_condensed_semi_bold.ttf");
  dwe::test_support::StandInBasePacks packs_{
      DWE_GAME_PACK,
      {{"ui/addons/modern/app/orion.json", manifest_},
       {"ui/addons/modern/app/app.js", app_},
       {"ui/addons/modern/app/fonts/noto_sans.ttf", font_},
       {"ui/addons/modern/app/fonts/noto_sans_bold.ttf", bold_},
       {"ui/addons/modern/app/fonts/pixel_body.ttf", pixelBody_},
       {"ui/addons/modern/app/fonts/pixel_small.ttf", pixelSmall_},
       {"ui/addons/modern/app/fonts/noto_sans_cjk_sc.otf", chinese_},
       {"ui/addons/modern/app/fonts/noto_sans_cjk_tc.otf", traditional_},
       {"ui/addons/modern/app/fonts/noto_sans_cjk_jp.otf", japanese_},
       {"ui/addons/modern/app/fonts/noto_sans_cjk_kr.otf", korean_},
       {"ui/addons/modern/app/fonts/saira_semi_condensed_medium.ttf", saira_},
       {"ui/addons/modern/app/fonts/saira_semi_condensed_semi_bold.ttf", sairaBold_}}};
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
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"title_options"});
}

TEST_CASE("the title goes to the game with the row the player confirms") {
  AppUi on;
  on.ui->show("main_menu", true);
  on.played.frame();
  on.played.press(GamepadButton::South);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"play"});
  CHECK_FALSE(on.ui->isVisible("main_menu"));
}

TEST_CASE("the mouse takes the focus once it is known where it was") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->show("main_menu", true);
  on.played.frame();
  const auto options = on.ui->elementRect("main_menu", "options");
  REQUIRE(options.has_value());
  const auto confirmed = [&] {
    on.played.press(GamepadButton::South);
    const std::vector<std::string> names = namesOf(on.ui->takeCommands());
    on.ui->show("main_menu", true);
    on.played.frame();
    return names;
  };
  on.played.point(options->left + 10.0F, options->top + 10.0F);
  CHECK(confirmed() == std::vector<std::string>{"play"});

  on.played.point(1.0F, 1.0F);
  on.played.point(options->left + 10.0F, options->top + 10.0F);
  CHECK(confirmed() == std::vector<std::string>{"title_options"});
}

TEST_CASE("a press on nothing leaves the focus on its row") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->show("main_menu", true);
  on.played.frame();
  const auto options = on.ui->elementRect("main_menu", "options");
  REQUIRE(options.has_value());
  on.played.point(1.0F, 1.0F);
  on.played.point(options->left + 10.0F, options->top + 10.0F);
  on.played.click(2.0F, 2.0F);
  on.played.press(GamepadButton::South);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"title_options"});
}

TEST_CASE("a skin stays under the pointer when its look goes on") {
  AppUi on;
  on.ui->resize(1280, 720);
  REQUIRE(on.ui->setSkin("pixel"));
  on.ui->show("skin_picker", true);
  on.played.frame();
  const auto astra = on.ui->elementRect("skin_picker", "skin-astra");
  REQUIRE(astra.has_value());
  const auto x = (astra->left + astra->right) / 2.0F;
  const auto y = (astra->top + astra->bottom) / 2.0F;
  on.played.point(1.0F, 1.0F);
  on.played.point(x, y);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"ui_skin_preview"});
  REQUIRE(on.ui->setSkin("devvago"));
  on.played.frame();
  on.played.click(x, y);
  const auto chosen = on.ui->takeCommands();
  CHECK(namesOf(chosen) == std::vector<std::string>{"ui_skin", "skin_picker_done"});
}

TEST_CASE("the save notice has its place before the game shows it") {
  AppUi on;
  on.ui->setSetting("save_indicator.opacity", 0.0);
  on.ui->show("save_indicator", false);
  on.played.frame();
  CHECK(on.ui->elementRect("save_indicator", "indicator").has_value());
}

TEST_CASE("the save notice is told what is drawn beside it") {
  AppUi on;
  on.ui->setSetting("shop_job.shown", true);
  on.ui->setSetting("shop_job.goal", 20.0);
  on.ui->setSetting("shop_job.tally", 5.0);
  on.ui->show("hud");
  on.ui->setSetting("save_indicator.opacity", 1.0);
  on.ui->show("save_indicator", false);
  on.played.frame();
  const auto job = on.ui->elementRect("hud", "job-fill");
  const auto notice = on.ui->elementRect("save_indicator", "indicator");
  REQUIRE(job.has_value());
  REQUIRE(notice.has_value());
  const auto drawn = on.ui->drawnRects("save_indicator");
  const auto covers = [&drawn](const ui::Ui::Rect& box) {
    return std::ranges::any_of(drawn, [&box](const ui::Ui::Rect& other) {
      return other.left < box.right && box.left < other.right && other.top < box.bottom &&
             box.top < other.bottom;
    });
  };
  CHECK(covers(*job));
  CHECK_FALSE(covers(*notice));
}

TEST_CASE("nothing of the minimap is drawn while the player or the game hides it") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->setSetting("minimap", std::string{"on"});
  on.ui->setSetting("hud.minimap_allowed", true);
  on.ui->setSetting("hud.shown", true);
  on.ui->show("hud");
  on.ui->show("save_indicator", false);
  on.played.frame();
  const auto place = on.ui->elementRect("hud", "minimap");
  REQUIRE(place.has_value());
  // An answer of the game is on screen one frame after its setting.
  const auto draws = [&on, &place] {
    on.played.frame();
    on.played.frame();
    return std::ranges::any_of(on.ui->drawnRects("save_indicator"), [&](const ui::Ui::Rect& box) {
      return box.left < place->right && place->left < box.right && box.top < place->bottom &&
             place->top < box.bottom;
    });
  };
  REQUIRE(draws());

  // The option changes in a menu, which covers the minimap meanwhile.
  const auto choose = [&on](const char* option) {
    on.ui->setSetting("hud.minimap_covered", true);
    on.ui->setSetting("minimap", std::string{option});
    on.played.frame();
    on.ui->setSetting("hud.minimap_covered", false);
  };
  choose("off");
  CHECK_FALSE(draws());
  choose("on");
  CHECK(draws());
  on.ui->setSetting("hud.minimap_allowed", false);
  CHECK_FALSE(draws());
  on.ui->setSetting("hud.minimap_allowed", true);
  on.ui->setSetting("hud.minimap_covered", true);
  CHECK_FALSE(draws());
}

TEST_CASE("the title starts on Continue when there is a save") {
  AppUi on;
  on.ui->setSetting("save.can_continue", true);
  on.ui->show("main_menu", true);
  on.played.frame();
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

TEST_CASE("the partner's bubble hangs over its head and stays inside the window") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->setSetting("hud.partner.visible", true);
  on.ui->setSetting("hud.partner.x", 50.0);
  on.ui->setSetting("hud.partner.y", 50.0);
  on.ui->setSetting("hud.need.0.active", true);
  on.ui->show("hud");
  on.played.frame();
  auto bubble = on.ui->elementRect("hud", "bubble");
  REQUIRE(bubble.has_value());
  CHECK((bubble->left + bubble->right) / 2.0F == doctest::Approx(640.0F));
  CHECK(bubble->bottom == doctest::Approx(360.0F).epsilon(0.05));

  on.ui->setSetting("hud.partner.x", 0.0);
  on.ui->setSetting("hud.partner.revision", 1.0);
  on.played.frame();
  bubble = on.ui->elementRect("hud", "bubble");
  REQUIRE(bubble.has_value());
  CHECK(bubble->left == doctest::Approx(6.0F));
}

TEST_CASE("a danger mark comes and goes with the game's") {
  AppUi on;
  on.ui->show("hud");
  on.played.frame();
  CHECK_FALSE(on.ui->elementRect("hud", "danger").has_value());
  on.ui->setSetting("hud.danger.3.visible", true);
  on.ui->setSetting("hud.danger.revision", 1.0);
  on.played.frame();
  CHECK(on.ui->elementRect("hud", "danger").has_value());
  on.ui->setSetting("hud.danger.3.visible", false);
  on.ui->setSetting("hud.danger.revision", 2.0);
  on.played.frame();
  CHECK_FALSE(on.ui->elementRect("hud", "danger").has_value());
}

TEST_CASE("the corners of the HUD keep clear of a cut-out, and a mark over an actor stays") {
  constexpr std::array Sides{"safe_area.left", "safe_area.top", "safe_area.right",
                             "safe_area.bottom"};
  constexpr std::array Corners{"minimap", "menu-button", "field-status"};
  constexpr double CutOut = 90.0;
  // How far the mark moves up and down by itself.
  constexpr float Bob = 5.0F;
  constexpr float Width = 1280.0F;
  constexpr float Height = 720.0F;
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->setSetting("minimap", std::string{"on"});
  on.ui->setSetting("hud.minimap_allowed", true);
  on.ui->setSetting("hud.shown", true);
  on.ui->setSetting("hud.danger.3.visible", true);
  on.ui->setSetting("hud.danger.3.x", 40.0);
  on.ui->setSetting("hud.danger.3.y", 30.0);
  on.ui->setSetting("hud.danger.revision", 1.0);
  on.ui->show("hud");
  on.played.frame();
  const auto mark = on.ui->elementRect("hud", "danger");
  REQUIRE(mark.has_value());
  for (std::size_t cut = 0; cut < Sides.size(); ++cut) {
    CAPTURE(cut);
    std::array<float, 4> inset{};
    inset.at(cut) = static_cast<float>(CutOut);
    on.ui->setSetting(Sides.at(cut), CutOut);
    on.played.frame();
    for (const char* corner : Corners) {
      CAPTURE(corner);
      const auto piece = on.ui->elementRect("hud", corner);
      REQUIRE(piece.has_value());
      CHECK(piece->left >= inset[0]);
      CHECK(piece->top >= inset[1]);
      CHECK(piece->right <= Width - inset[2]);
      CHECK(piece->bottom <= Height - inset[3]);
    }
    const auto now = on.ui->elementRect("hud", "danger");
    REQUIRE(now.has_value());
    CHECK(now->left == mark->left);
    CHECK(std::abs(now->top - mark->top) <= Bob);
    on.ui->setSetting(Sides.at(cut), 0.0);
  }
}

TEST_CASE("a menu stays in the middle beside a cut-out while its background goes under it") {
  struct Menu {
    const char* screen;
    const char* background;
    const char* piece;
  };
  constexpr std::array Menus{Menu{"pause_menu", "scrim", "panel"},
                             Menu{"main_menu", "scrim", "panel"},
                             Menu{"dev_menu", "dev-scrim", "dev-window"},
                             Menu{"card_duel_hub", "duel-hub", "duel-hub-panel"},
                             Menu{"new_game_mode", "scrim", "panel"},
                             Menu{"sleep_menu", "scrim", "panel"}};
  constexpr double CutOut = 90.0;
  constexpr float Width = 1600.0F;
  const auto middle = [](const auto& piece) { return (piece.left + piece.right) / 2.0F; };
  AppUi on;
  on.ui->resize(1600, 720);
  for (const Menu& menu : Menus) {
    CAPTURE(menu.screen);
    on.ui->show(menu.screen, true);
    on.played.frame();
    const auto before = on.ui->elementRect(menu.screen, menu.piece);
    REQUIRE(before.has_value());
    REQUIRE(before->right > before->left);
    on.ui->setSetting("safe_area.left", CutOut);
    on.played.frame();
    const auto piece = on.ui->elementRect(menu.screen, menu.piece);
    const auto background = on.ui->elementRect(menu.screen, menu.background);
    REQUIRE(piece.has_value());
    REQUIRE(background.has_value());
    CHECK(piece->left >= CutOut);
    CHECK(piece->right <= Width - CutOut);
    CHECK(middle(*piece) == doctest::Approx{middle(*before)});
    CHECK(background->left == 0.0F);
    CHECK(background->right == Width);
    on.ui->setSetting("safe_area.left", 0.0);
    on.played.frame();
    CHECK(on.ui->elementRect(menu.screen, menu.piece) == before);
    on.ui->hide(menu.screen);
  }
}

TEST_CASE("a player without a room goes from the room's screens to the search") {
  for (const char* screen : {"online_room", "online_status"}) {
    CAPTURE(screen);
    AppUi on;
    on.ui->show(screen);
    on.played.frame();
    on.played.frame();
    CHECK_FALSE(on.ui->isVisible(screen));
    CHECK(on.ui->isVisible("online_rooms"));
  }
}

TEST_CASE("the carer's prompt and notice come and go without a change of its score") {
  AppUi on;
  on.ui->setSetting("poop_care.on", true);
  on.ui->show("care_hud");
  on.played.frame();
  CHECK_FALSE(on.ui->elementRect("care_hud", "care-prompt").has_value());
  on.ui->setSetting("poop_care.prompt", std::string{"scoop"});
  on.ui->setSetting("poop_care.toast.shown", true);
  on.played.frame();
  CHECK(on.ui->elementRect("care_hud", "care-prompt").has_value());
  CHECK(on.ui->elementRect("care_hud", "notice-bar").has_value());
  on.ui->setSetting("poop_care.prompt", std::string{});
  on.ui->setSetting("poop_care.toast.shown", false);
  on.played.frame();
  CHECK_FALSE(on.ui->elementRect("care_hud", "care-prompt").has_value());
  CHECK_FALSE(on.ui->elementRect("care_hud", "notice-bar").has_value());
}

TEST_CASE("the shop job's bar shows while the job runs and its button asks for the rules") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->setSetting("shop_job.shown", true);
  on.ui->setSetting("shop_job.goal", 20.0);
  on.ui->setSetting("shop_job.tally", 5.0);
  on.ui->show("hud");
  on.played.frame();
  const auto bar = on.ui->elementRect("hud", "job-bar");
  const auto fill = on.ui->elementRect("hud", "job-fill");
  REQUIRE(bar.has_value());
  REQUIRE(fill.has_value());
  CHECK((fill->right - fill->left) * 4.0F == doctest::Approx(bar->right - bar->left).epsilon(0.01));

  const auto button = on.ui->elementRect("hud", "shop-job-rules");
  REQUIRE(button.has_value());
  on.played.click((button->left + button->right) / 2.0F, (button->top + button->bottom) / 2.0F);
  CHECK(namesOf(on.ui->takeCommands()) == std::vector<std::string>{"shop_job_rules"});
}

struct BirdList {
  AppUi on;

  BirdList() {
    on.ui->resize(1280, 720);
    on.ui->setSetting("bird.phase", std::string{"list"});
    on.ui->setSetting("bird.total", 5.0);
    place(1.0);
    on.ui->show("bird_transport", true);
    on.played.frame();
    static_cast<void>(on.ui->takeCommands());
  }

  void place(double cursor) { on.ui->setSetting("bird.cursor", cursor); }

  [[nodiscard]] std::pair<float, float> row(int at) const {
    const auto box = on.ui->elementRect("bird_transport", "row-tap");
    REQUIRE(box.has_value());
    return {(box->left + box->right) / 2.0F,
            box->top + (static_cast<float>(at) + 0.5F) * (box->bottom - box->top)};
  }

  [[nodiscard]] std::vector<std::string> pressed() {
    std::vector<std::string> steps;
    for (const ui::UiCommand& command : on.ui->takeCommands()) {
      CHECK(command.name == "bird_action");
      steps.push_back(std::get<std::string>(command.value));
    }
    return steps;
  }
};

TEST_CASE("a click takes the cursor of a game's list to its row, and another picks it") {
  BirdList list;
  const auto [x, y] = list.row(3);
  list.on.played.click(x, y);
  CHECK(list.pressed() == std::vector<std::string>{"down", "down"});
  list.place(3.0);
  list.on.played.frame();
  list.on.played.click(x, y);
  CHECK(list.pressed() == std::vector<std::string>{"confirm"});
}

TEST_CASE("the wheel and a drag move the cursor of a game's list") {
  BirdList list;
  const auto [x, y] = list.row(1);
  list.on.ui->handleEvent(platform::MouseMoved{.x = x, .y = y});
  list.on.ui->handleEvent(platform::MouseWheelMoved{.x = 0.0F, .y = -1.0F});
  list.on.played.frame();
  CHECK(list.pressed() == std::vector<std::string>{"down"});
  list.on.ui->handleEvent(platform::MouseWheelMoved{.x = 0.0F, .y = 1.0F});
  list.on.played.frame();
  CHECK(list.pressed() == std::vector<std::string>{"up"});

  list.on.played.drag(x, list.row(3).second, list.row(2).second - 2.0F);
  CHECK(list.pressed() == std::vector<std::string>{"down"});
}

TEST_CASE("the bar beside a long list follows the wheel") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->setSetting("pause_menu.start_page", std::string{"options"});
  on.ui->show("pause_menu", true);
  on.played.frame();
  const auto list = on.ui->elementRect("pause_menu", "side-window");
  const auto before = on.ui->elementRect("pause_menu", "side-thumb");
  REQUIRE(list.has_value());
  REQUIRE(before.has_value());
  on.ui->handleEvent(
      platform::MouseMoved{.x = list->left + 20.0F, .y = (list->top + list->bottom) / 2.0F});
  on.ui->handleEvent(platform::MouseWheelMoved{.x = 0.0F, .y = -1.0F});
  on.played.frame();
  on.played.frame();
  const auto after = on.ui->elementRect("pause_menu", "side-thumb");
  REQUIRE(after.has_value());
  CHECK(after->top > before->top);
}

TEST_CASE("the right button goes back in a window") {
  BirdList list;
  const auto [x, y] = list.row(0);
  list.on.played.click(x, y, platform::MouseButton::Right);
  CHECK(list.pressed() == std::vector<std::string>{"cancel"});
}

TEST_CASE("the story's box holds a name over four lines") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->setSetting("story_textbox.open", true);
  for (const std::string skin : {"pixel", "devvago"}) {
    CAPTURE(skin);
    REQUIRE(on.ui->setSkin(skin));
    on.ui->setSetting("story_textbox.row_count", 4.0);
    on.ui->show("story_textbox");
    on.played.frame();
    const auto four = on.ui->elementRect("story_textbox", "story-box");
    on.ui->setSetting("story_textbox.row_count", 5.0);
    on.ui->setSetting("story_textbox.revision", 1.0);
    on.played.frame();
    const auto five = on.ui->elementRect("story_textbox", "story-box");
    const auto last = on.ui->elementRect("story_textbox", "row-4");
    REQUIRE(four.has_value());
    REQUIRE(five.has_value());
    REQUIRE(last.has_value());
    CHECK(four->bottom - four->top == doctest::Approx(177.0F));
    CHECK(five->bottom == doctest::Approx(four->bottom));
    CHECK(last->bottom + (last->bottom - last->top) / 6.0F <= five->bottom);
    on.ui->hide("story_textbox");
    on.ui->setSetting("story_textbox.revision", 2.0);
  }
}

// A city of that many residents as the game publishes it.
void publishCity(ui::Ui& ui, int residents) {
  std::string species;
  std::string ones;
  for (int at = 0; at < residents; ++at) {
    species += (at == 0 ? "" : ",") + std::to_string(at + 3);
    ones += at == 0 ? "1" : ",1";
  }
  ui.setSetting("player.city.species", species);
  for (const char* list : {"levels", "points", "recruited"}) {
    ui.setSetting(std::string{"player.city."} + list, ones);
  }
}

void pressTimes(AppUi& on, GamepadButton button, int times) {
  for (int at = 0; at < times; ++at) {
    on.played.press(button);
  }
}

TEST_CASE("every resident of a large city stands over the name strip") {
  const std::array skins{std::pair{std::string{"pixel"}, 4}, std::pair{std::string{"devvago"}, 3}};
  for (const auto& [skin, tabs] : skins) {
    for (const int residents : {60, 70, 84}) {
      CAPTURE(skin);
      CAPTURE(residents);
      AppUi on;
      on.ui->resize(1280, 720);
      REQUIRE(on.ui->setSkin(skin));
      publishCity(*on.ui, residents);
      on.ui->show("pause_menu", true);
      on.played.frame();
      const auto entry = on.ui->elementRect("pause_menu", "of-player");
      REQUIRE(entry.has_value());
      on.played.click((entry->left + entry->right) / 2.0F, (entry->top + entry->bottom) / 2.0F);
      pressTimes(on, GamepadButton::DpadRight, tabs);
      on.played.press(GamepadButton::South);
      pressTimes(on, GamepadButton::DpadDown, 7);
      pressTimes(on, GamepadButton::DpadRight, 14);
      const auto last = on.ui->elementRect("pause_menu", "city-cursor");
      const auto strip = on.ui->elementRect("pause_menu", "city-name-box");
      REQUIRE(last.has_value());
      REQUIRE(strip.has_value());
      CHECK(last->right <= strip->right + 8.0F);
      CHECK(last->bottom <= strip->top + 6.0F);
    }
  }
}

// A goal of the notebook with six entries, the first with a hint the player has not seen, a
// count and two conditions of which one holds.
void publishNotebook(ui::Ui& ui, const std::string& style) {
  ui.setSetting("notebook_style", style);
  ui.setSetting("notebook.owned", true);
  ui.setSetting("notebook.goals", 2.0);
  ui.setSetting("notebook.goal", 1.0);
  ui.setSetting("notebook.entries", 6.0);
  ui.setSetting("notebook.tallies", 3.0);
  for (int at = 1; at <= 3; ++at) {
    const std::string tally = "notebook.tally." + std::to_string(at) + ".";
    ui.setSetting(tally + "label", "a long name of what the goal asks for");
    ui.setSetting(tally + "count", at == 1 ? 23.0 : at - 2.0);
    ui.setSetting(tally + "goal", at == 1 ? 50.0 : 1.0);
  }
  for (int at = 1; at <= 6; ++at) {
    const std::string entry = "notebook.entry." + std::to_string(at) + ".";
    ui.setSetting(entry + "level", at == 1 ? 1.0 : 0.0);
    ui.setSetting(entry + "seen", 0.0);
    ui.setSetting(entry + "x", 0.15 * at);
    ui.setSetting(entry + "y", 0.5);
  }
  ui.setSetting("notebook.revision", 1.0);
}

TEST_CASE("the notebook turns its pages in each of its designs") {
  for (const std::string skin : {"pixel", "devvago"}) {
    for (const std::string style : {"book", "board", "map"}) {
      CAPTURE(skin);
      CAPTURE(style);
      AppUi on;
      on.ui->resize(1280, 720);
      REQUIRE(on.ui->setSkin(skin));
      publishNotebook(*on.ui, style);
      on.ui->show("notebook", true);
      on.played.frame();
      const auto answers = [&] {
        std::vector<std::string> values;
        for (const ui::UiCommand& command : on.ui->takeCommands()) {
          values.push_back(command.name + " " + std::get<std::string>(command.value));
        }
        return values;
      };
      CHECK(answers() == std::vector<std::string>{"notebook_action seen"});
      on.ui->setSetting("reduced_motion", true);
      on.played.frame();
      const auto conditions = on.ui->elementRect("notebook", "notebook-checks");
      const auto holds = on.ui->elementRect("notebook", "holds");
      REQUIRE(conditions.has_value());
      REQUIRE(holds.has_value());
      CHECK(conditions->left >= 0.0F);
      CHECK(holds->right <= conditions->right + 1.0F);
      if (const auto meter = on.ui->elementRect("notebook", "notebook-meter")) {
        CHECK(conditions->bottom <= meter->top + 1.0F);
        CHECK(conditions->right <= meter->right + 1.0F);
      }
      const auto first = on.ui->elementRect("notebook", "on");
      REQUIRE(first.has_value());
      on.played.press(GamepadButton::DpadRight);
      const auto second = on.ui->elementRect("notebook", "on");
      REQUIRE(second.has_value());
      CHECK(second->left > first->left + 20.0F);
      CHECK(second->right <= 1280.0F);
      on.played.press(GamepadButton::RightShoulder);
      CHECK(answers() == std::vector<std::string>{"notebook_action next"});
      on.played.press(GamepadButton::East);
      CHECK_FALSE(on.ui->isVisible("notebook"));
    }
  }
}

TEST_CASE("the pause menu opens the notebook of a player who has it") {
  AppUi on;
  on.ui->resize(1280, 720);
  on.ui->show("pause_menu", true);
  on.played.frame();
  CHECK_FALSE(on.ui->elementRect("pause_menu", "of-notebook").has_value());
  publishNotebook(*on.ui, "book");
  on.played.frame();
  const auto entry = on.ui->elementRect("pause_menu", "of-notebook");
  REQUIRE(entry.has_value());
  on.played.click((entry->left + entry->right) / 2.0F, (entry->top + entry->bottom) / 2.0F);
  CHECK(on.ui->isVisible("notebook"));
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
