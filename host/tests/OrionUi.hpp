#pragma once

#include <ActionMap.hpp>
#include <InputState.hpp>
#include <OpenTestUi.hpp>
#include <PlatformEvents.hpp>
#include <ScriptAnswers.hpp>
#include <StandInBasePacks.hpp>
#include <Ui.hpp>
#include <UiTableBackend.hpp>

#include <doctest/doctest.h>

#include <algorithm>
#include <memory>
#include <numeric>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

extern "C" int dwe_ui_backend_entry_orion(std::uint32_t hostAbi, const dwe_ui_host* host,
                                          const dwe_ui_backend_api** out, char* error,
                                          std::uint32_t capacity);

namespace dw_ui_modern {

namespace input = dwe::input;
namespace platform = dwe::platform;
namespace ui = dwe::ui;

inline constexpr std::string_view UiFolder = "ui/addons/modern";
inline constexpr double Tick = 1.0 / 60.0;

// A UI of this backend over a pack that holds its files.
inline std::unique_ptr<ui::Ui> openOrion(const dwe::test_support::StandInBasePacks& packs) {
  ui::UiDesc desc = dwe::contract::descOver(packs.files());
  desc.answers = &dwe::ui_answers::scriptAnswers;
  auto made =
      ui::createUi(desc, ui::tableBackend(&dwe_ui_backend_entry_orion, {},
                                          {.choice = "orion", .folder = std::string{UiFolder}}));
  REQUIRE_MESSAGE(made.has_value(), made.error().message);
  return std::move(*made);
}

// A UI with the player's pad.
class Played {
public:
  explicit Played(ui::Ui& ui, platform::GamepadFamily family = platform::GamepadFamily::Generic)
      : ui_{&ui}, input_{input::defaultActionMap()} {
    input_.handle(platform::GamepadConnected{.id = Pad, .family = family, .name = "pad"});
  }

  void frame() {
    ui_->tick(input_, Tick);
    input_.endTick();
    ui_->update();
  }

  void press(platform::GamepadButton button) {
    for (const bool down : {true, false}) {
      input_.handle(platform::GamepadButtonChanged{.id = Pad, .button = button, .down = down});
      frame();
    }
  }

  // Pushes a stick all the way and lets it go.
  void push(platform::GamepadAxis axis, float way) {
    for (const float value : {way, 0.0F}) {
      input_.handle(platform::GamepadAxisMoved{.id = Pad, .axis = axis, .value = value});
      frame();
    }
  }

  void changeControls() {
    input_.controls().setPlayer(input::defaultActionMap());
    frame();
  }

  void point(float x, float y) {
    ui_->handleEvent(platform::MouseMoved{.x = x, .y = y});
    frame();
  }

  void click(float x, float y, platform::MouseButton button = platform::MouseButton::Left) {
    ui_->handleEvent(platform::MouseMoved{.x = x, .y = y});
    for (const bool down : {true, false}) {
      ui_->handleEvent(platform::MouseButtonChanged{.button = button, .down = down});
      frame();
    }
  }

  void drag(float x, float from, float to) {
    const auto hold = [&](bool down) {
      ui_->handleEvent(
          platform::MouseButtonChanged{.button = platform::MouseButton::Left, .down = down});
      frame();
    };
    point(x, from);
    hold(true);
    point(x, std::midpoint(from, to));
    point(x, to);
    hold(false);
  }

private:
  static constexpr platform::GamepadId Pad = 1;

  ui::Ui* ui_;
  input::InputState input_;
};

inline std::vector<std::string> namesOf(const std::vector<ui::UiCommand>& commands) {
  std::vector<std::string> names;
  std::ranges::transform(commands, std::back_inserter(names), &ui::UiCommand::name);
  return names;
}

} // namespace dw_ui_modern
