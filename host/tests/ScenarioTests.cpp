#include <RecordingBackend.hpp>
#include <RunningRecording.hpp>
#include <UiContractKeys.hpp>
#include <UiContractValue.hpp>

#include <string>
#include <variant>

#include "OrionUi.hpp"
#include "ProbeBundle.hpp"

namespace dw_ui_modern {
namespace {

namespace backend = dwe::ui_backend;

// This backend's entry with its running instance in reach.
class Running {
public:
  static int entry(std::uint32_t abi, const dwe_ui_host* host, const dwe_ui_backend_api** out,
                   char* error, std::uint32_t capacity) {
    if (dwe_ui_backend_entry_orion(abi, host, &plain, error, capacity) != 0) {
      return 1;
    }
    static dwe_ui_backend_api kept;
    kept = *plain;
    kept.create = [](const dwe_ui_host* on, const dwe_ui_create* config, dwe_ui_backend** made,
                     char* why, std::uint32_t room) {
      const int created = plain->create(on, config, made, why, room);
      instance = *made;
      return created;
    };
    *out = &kept;
    return 0;
  }

  static inline const dwe_ui_backend_api* plain = nullptr;
  static inline dwe_ui_backend* instance = nullptr;
};

// What the game does in the scenario: settings of three kinds, a window over the field and the
// frames between them.
std::vector<backend::Step> recordedScenario(const ProbePacks& probe) {
  auto made = ui::createUi(dwe::contract::descOver(probe.packs().files()),
                           ui::tableBackend(&backend::RunningRecording::entry<>));
  REQUIRE(made.has_value());
  ui::Ui& ui = **made;
  Played played{ui};
  ui.setSetting("bird.speaker", std::string{"carrier"});
  ui.setSetting("digital_time", true);
  played.frame();
  ui.show("hud");
  ui.show("pause_menu", true);
  played.frame();
  ui.hide("pause_menu");
  ui.setSetting("bird.speaker", std::string{"keeper"});
  played.frame();
  return backend::RunningRecording::get()->scenario();
}

TEST_CASE("a scenario recorded on the recording backend runs on the Orion backend") {
  const ProbePacks probe;
  const std::vector<backend::Step> scenario = recordedScenario(probe);
  REQUIRE(scenario.size() >= 8);

  auto made = ui::createUi(
      dwe::contract::descOver(probe.packs().files()),
      ui::tableBackend(&Running::entry, {}, {.choice = "orion", .folder = std::string{UiFolder}}));
  REQUIRE(made.has_value());
  ui::Ui& ui = **made;
  ui.update();
  static_cast<void>(ui.takeCommands());
  const ui::ContractKeys keys{&dwe_ui_contract_table};
  backend::replay(*Running::plain, Running::instance, scenario,
                  [&](const dwe_ui_key& key, const backend::OwnedValue& value) {
                    ui.setSetting(keys.name(key), ui::uiValueOf(value.get()));
                  });
  std::vector<std::string> said;
  for (const ui::UiCommand& command : ui.takeCommands()) {
    said.push_back(std::get<std::string>(command.value));
  }
  CHECK(said == std::vector<std::string>{"carrier", "keeper"});
  CHECK(ui.isVisible("hud"));
  CHECK_FALSE(ui.isVisible("pause_menu"));
}

} // namespace
} // namespace dw_ui_modern
