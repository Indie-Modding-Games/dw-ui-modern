#pragma once

#include <StandInBasePacks.hpp>

#include <string>
#include <string_view>

namespace dw_ui_modern {

inline constexpr std::string_view ProbeManifest =
    R"({"version": 0, "entry": "app.js", "contract": 2, "fonts": []})";

// A UI without a screen: a setting comes in and goes back out as a command, and an answer to a
// query as another. A speaker named `prompt:<action>` or `image:<reference>` asks for that, and
// controls the player changed go back out too.
inline constexpr std::string_view ProbeApp = R"js(
let last = 0;
const call = (name, args) => globalThis.__orionHostCommand(++last, name, JSON.stringify(args));
const waiting = new Map();
const ask = (name, args) => {
  waiting.set(last + 1, name);
  call(name, args);
};
const ASKED = { prompt: "action", image: "reference" };
globalThis.__orionHostDeliver = (json) => {
  const batch = JSON.parse(json);
  const speaker = batch.s["setting.bird.speaker"];
  const [kind, name] = (speaker ?? "").split(":");
  if (ASKED[kind]) ask(`host.${kind}`, { [ASKED[kind]]: name });
  else if (speaker) call("command.bird_action", { value: speaker });
  const page = batch.s["setting.pause_menu.start_page"];
  if (page) call("command.bird_action", { value: page });
  const controls = batch.s["host.controls"];
  if (controls && !controls.endsWith("/0")) call("command.bird_action", { value: controls });
  const skin = batch.s["host.look"]?.skin;
  if (skin) call("command.bird_action", { value: skin });
  for (const [event, fields] of batch.e) {
    if (event === "host.step") call("command.bird_action", { value: fields.step });
  }
  for (const [id, ok, value] of batch.r) {
    if (!waiting.has(id)) continue;
    call("command.bird_action", { value: `${ok} ${JSON.stringify(value)}` });
  }
};
call("host.ready", { screens: ["pause_menu"] });
ask("host.languages", {});
)js";

// The packs a probe UI runs on.
class ProbePacks {
public:
  [[nodiscard]] const dwe::test_support::StandInBasePacks& packs() const { return packs_; }

private:
  dwe::test_support::StandInBasePacks packs_{DWE_GAME_PACK,
                                             {{"ui/addons/modern/app/orion.json", ProbeManifest},
                                              {"ui/addons/modern/app/app.js", ProbeApp}}};
};

} // namespace dw_ui_modern
