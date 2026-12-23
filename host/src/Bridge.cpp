#include "Bridge.hpp"

#include <DweUiBackend.hpp>

#include <algorithm>
#include <array>
#include <format>
#include <set>

#include "Answers.hpp"
#include "Schema.hpp"

namespace dw_ui_modern {
namespace {

constexpr std::size_t FirstRows = 256;
constexpr std::array<std::string_view, 5> Cues{"move", "confirm", "cancel", "box_open",
                                               "box_close"};

// The words a screen reads for the kind of a control and for how its family marks a face button,
// in the order of the engine's GlyphKind and FaceStyle.
constexpr std::array<std::string_view, 6> GlyphKinds{"none", "key",    "mouse",
                                                     "face", "button", "stick"};
constexpr std::array<std::string_view, 3> FaceStyles{"letters", "shapes", "positions"};

template <std::size_t Count>
std::string_view nameAt(const std::array<std::string_view, Count>& names, std::uint32_t at) {
  return at < Count ? names[at] : names.front();
}

// How the game tells a screen the page to open on: set just before it shows the screen and emptied
// right after. The UI's scripts run later, so the page stays until the screen closes.
struct StartPage {
  std::string_view setting;
  std::string_view screen;
};
constexpr std::array StartPages{StartPage{"pause_menu.start_page", "pause_menu"}};

// A text the host writes into a buffer of ours, asked again when it did not fit.
template <class Write>
std::string hostText(Write write) {
  std::string text(256, '\0');
  const std::uint32_t needed = write(text.data(), static_cast<std::uint32_t>(text.size()));
  const bool fits = needed <= text.size();
  text.resize(needed);
  return fits ? text : (write(text.data(), needed), text);
}

std::uint32_t lengthOf(std::string_view text) {
  return static_cast<std::uint32_t>(text.size());
}

std::vector<dwe_ui_value> argumentsOf(const Json& list) {
  std::vector<dwe_ui_value> values;
  if (const Json::List* items = list.list()) {
    std::ranges::transform(*items, std::back_inserter(values),
                           [](const Json& item) { return valueOf(&item); });
  }
  return values;
}

std::vector<std::string> textsOf(const Json& list) {
  std::vector<std::string> texts;
  std::ranges::transform(*list.list(), std::back_inserter(texts),
                         [](const Json& item) { return *item.string(); });
  return texts;
}

std::string stateOf(const Entry& entry) {
  return std::format("{}.{}", module::Setting, entry.name());
}

} // namespace

Bridge::Bridge(const dwe_ui_host& host, const Contract& contract, Runtime& runtime,
               Screens& screens)
    : host_{&host}, contract_{&contract}, runtime_{&runtime}, screens_{&screens}, rows_(FirstRows),
      pictures_{[this](const std::string& reference) { return texelsOf(reference); },
                [this](const PictureQueue::Wanted& picture) {
                  runtime_->reply(picture.command, image(picture.reference));
                }} {
  for (const std::uint8_t kind : {DWE_UI_K_SETTING, DWE_UI_K_OPTION}) {
    for (const Entry* entry : contract.named(kind)) {
      const dwe_ui_key key{.entry = entry->desc->entry, .index = {0, 0, 0}};
      if (!entry->indexed()) {
        runtime.setState(stateOf(*entry), read(*entry, key));
      }
    }
  }
}

void Bridge::settingsChanged(std::span<const dwe_ui_key> keys) {
  for (const dwe_ui_key& key : keys) {
    if (keepStartPage(key)) {
      continue;
    }
    changed_.insert_or_assign(dwe::ui_backend::keyBits(key), key);
  }
}

bool Bridge::keepStartPage(const dwe_ui_key& key) {
  const Entry* entry = contract_->entry(key.entry);
  const auto kept = entry == nullptr
                        ? StartPages.end()
                        : std::ranges::find(StartPages, entry->name(), &StartPage::setting);
  if (kept == StartPages.end()) {
    return false;
  }
  const Json page = read(*entry, key);
  const std::string* text = page.string();
  if (text != nullptr && !text->empty()) {
    runtime_->setState(stateOf(*entry), page);
    emptied_.erase(dwe::ui_backend::keyBits(key));
    return true;
  }
  emptied_.insert_or_assign(dwe::ui_backend::keyBits(key),
                            Emptied{.key = key, .screen = contract_->screen(kept->screen)});
  return true;
}

void Bridge::publishSettings() {
  std::erase_if(emptied_, [this](const auto& each) {
    const Emptied& emptied = each.second;
    const bool open = emptied.screen && screens_->isOpen(*emptied.screen);
    if (!open) {
      changed_.insert_or_assign(each.first, emptied.key);
    }
    return !open;
  });
  std::set<const Entry*> lists;
  for (const auto& [bits, key] : std::exchange(changed_, {})) {
    const Entry* entry = contract_->entry(key.entry);
    if (entry == nullptr) {
      continue;
    }
    if (entry->indexed()) {
      placed_[entry->first].insert_or_assign(contract_->place(*entry, key), read(*entry, key));
      lists.insert(contract_->entry(entry->first));
    } else {
      runtime_->setState(stateOf(*entry), read(*entry, key));
    }
  }
  for (const Entry* entry : lists) {
    Json::List list;
    for (const auto& [place, value] : placed_[entry->first]) {
      Json row = Json::object();
      row.set("at", Json{place}).set("value", value);
      list.push_back(std::move(row));
    }
    runtime_->setState(stateOf(*entry), Json{std::move(list)});
  }
}

Json Bridge::read(const Entry& entry, const dwe_ui_key& key) const {
  dwe_ui_value value{};
  const bool given = host_->game->setting(host_->user, key, &value) != 0;
  return given ? jsonOf(entry.desc->value_kind, value) : Json{};
}

void Bridge::fireEvent(const dwe_ui_key& event, std::span<const dwe_ui_field> fields) {
  if (const Entry* entry = contract_->entry(event.entry)) {
    runtime_->emit(std::format("{}.{}", module::Event, entry->name()),
                   recordOf(*contract_, *entry, fields));
  }
}

std::size_t Bridge::serve() {
  std::size_t count = 0;
  const OrionCommand* commands = orion_take_commands(runtime_->get(), &count);
  for (const OrionCommand& command : std::span{commands, count}) {
    serve(command);
  }
  return count;
}

void Bridge::serve(const OrionCommand& command) {
  const std::string_view full = command.name;
  const std::size_t dot = full.find('.');
  const std::string_view from = full.substr(0, dot);
  const std::string_view name = full.substr(dot + 1);
  const std::optional<Json> args = Json::parse(command.args_json);
  if (!args) {
    runtime_->refuse(command.id, "the arguments are no JSON");
    return;
  }
  if (from == module::Host) {
    serveHost(command, name, *args);
    return;
  }
  if (from == module::Query) {
    ask(command, *contract_->find(DWE_UI_K_QUERY, name), *args);
    return;
  }
  if (from == module::Action) {
    act(command, *contract_->find(DWE_UI_K_ACTION, name), *args);
    return;
  }
  const bool report = from == module::Report;
  const Entry* entry = contract_->find(
      report ? std::uint8_t{DWE_UI_K_REPORT} : std::uint8_t{DWE_UI_K_COMMAND}, name);
  send(command, entry == nullptr ? *contract_->find(DWE_UI_K_OPTION, name) : *entry, *args, report);
}

void Bridge::send(const OrionCommand& command, const Entry& entry, const Json& args, bool report) {
  const std::optional<dwe_ui_key> key = contract_->key(entry, args.find("at"));
  if (!key) {
    runtime_->refuse(command.id, "it names a place the contract does not have");
    return;
  }
  const dwe_ui_value value = valueOf(args.find("value"));
  const dwe_ui_host_contract& game = *host_->game;
  const int taken =
      report ? game.report(host_->user, *key, &value) : game.command(host_->user, *key, &value, 0);
  runtime_->reply(command.id, Json{taken != 0});
}

void Bridge::ask(const OrionCommand& command, const Entry& entry, const Json& args) {
  const std::optional<Json> given = Json::parse(args.text("args"));
  const std::vector<dwe_ui_value> values =
      given ? argumentsOf(*given) : std::vector<dwe_ui_value>{};
  const dwe_ui_key key{.entry = entry.desc->entry, .index = {0, 0, 0}};
  std::uint32_t count = 0;
  const auto query = [&] {
    return host_->game->query(host_->user, key, values.data(),
                              static_cast<std::uint32_t>(values.size()), rows_.data(),
                              static_cast<std::uint32_t>(rows_.size()), &count) != 0;
  };
  bool answered = query();
  if (count > rows_.size()) {
    rows_.resize(count);
    answered = query();
  }
  runtime_->reply(command.id, answerOf(*contract_, entry,
                                       answered ? std::span<const dwe_ui_field>{rows_}.first(count)
                                                : std::span<const dwe_ui_field>{}));
}

void Bridge::act(const OrionCommand& command, const Entry& entry, const Json& args) {
  const std::optional<Json> given = Json::parse(args.text("args"));
  const std::vector<dwe_ui_value> values =
      given ? argumentsOf(*given) : std::vector<dwe_ui_value>{};
  const dwe_ui_key key{.entry = entry.desc->entry, .index = {0, 0, 0}};
  dwe_ui_value reason = dwe::ui_backend::noValue();
  const bool asked = host_->game->action(host_->user, key, values.data(),
                                         static_cast<std::uint32_t>(values.size()), &reason) != 0;
  Json result = Json::object();
  result.set("asked", Json{asked}).set("reason", jsonOf(DWE_UI_V_STR, reason));
  runtime_->reply(command.id, result);
}

void Bridge::serveHost(const OrionCommand& command, std::string_view name, const Json& args) {
  Json result = Json::object();
  if (name == "texts") {
    result = texts(args);
  } else if (name == "text") {
    result = text(args);
  } else if (name == "languages") {
    result = languages();
  } else if (name == "prompt") {
    result = prompt(args);
  } else if (name == "image") {
    pictures_.want({.command = command.id, .reference = std::string{args.text("reference")}});
    return;
  } else if (name == "cue") {
    const auto cue = std::ranges::find(Cues, args.text("cue"));
    if (cue != Cues.end()) {
      host_->game->cue(host_->user, static_cast<std::uint32_t>(cue - Cues.begin()));
    }
  } else if (name == "ready") {
    const std::vector<std::string> names = textsOf(*args.find("screens"));
    screens_->setKnown({names.begin(), names.end()});
  } else if (const std::optional<std::uint32_t> screen = contract_->screen(args.text("screen"))) {
    if (name == "open") {
      screens_->open(*screen, *args.find("modal")->boolean(), {});
    } else {
      screens_->close(*screen);
    }
  }
  runtime_->reply(command.id, result);
}

Json Bridge::texts(const Json& args) const {
  Json::List found;
  for (const Json& key : *args.find("keys")->list()) {
    found.emplace_back(hostText([&](char* out, std::uint32_t capacity) {
      return host_->text->text(host_->user, key.string()->data(), lengthOf(*key.string()), nullptr,
                               0, out, capacity);
    }));
  }
  return Json{std::move(found)};
}

Json Bridge::text(const Json& args) const {
  const std::string_view key = args.text("key");
  std::vector<dwe_ui_text_argument> values;
  for (const Json& each : *args.find("values")->list()) {
    const std::string_view name = each.text("name");
    const std::string_view value = each.text("value");
    values.push_back({.name = name.data(),
                      .name_length = lengthOf(name),
                      .value = value.data(),
                      .value_length = lengthOf(value)});
  }
  return Json{hostText([&](char* out, std::uint32_t capacity) {
    return host_->text->text(host_->user, key.data(), lengthOf(key), values.data(),
                             static_cast<std::uint32_t>(values.size()), out, capacity);
  })};
}

Json Bridge::languages() const {
  Json::List found;
  const std::uint32_t count = host_->text->language_count(host_->user);
  for (std::uint32_t at = 0; at < count; ++at) {
    std::uint32_t length = 0;
    const char* name = host_->text->language_name(host_->user, at, &length);
    found.emplace_back(std::string_view{name, length});
  }
  return Json{std::move(found)};
}

Json Bridge::prompt(const Json& args) const {
  const std::string_view action = args.text("action");
  Json made = Json::object();
  made.set("label", Json{hostText([&](char* out, std::uint32_t capacity) {
             return host_->input->prompt_label(host_->user, action.data(), lengthOf(action), out,
                                               capacity);
           })});
  dwe_ui_prompt_glyph glyph{};
  host_->input->prompt_glyph(host_->user, action.data(), lengthOf(action), &glyph);
  made.set("symbol", Json{std::string_view{glyph.symbol, glyph.symbol_length}})
      .set("kind", Json{nameAt(GlyphKinds, glyph.kind)})
      .set("face", Json{nameAt(FaceStyles, glyph.face)})
      .set("touch", Json{glyph.touch != 0})
      .set("position", Json{std::string_view{glyph.position, glyph.position_length}});
  return made;
}

std::size_t Bridge::texelsOf(const std::string& reference) const {
  std::uint32_t width = 0;
  std::uint32_t height = 0;
  host_->files->image_size(host_->user, reference.data(), lengthOf(reference), &width, &height);
  return std::size_t{width} * height;
}

// The picture's name in the runtime is its reference in the packs.
Json Bridge::image(const std::string& reference) {
  const std::string source = std::format("host:{}", reference);
  dwe_ui_image image{};
  Json made = Json::object();
  if (host_->files->image_load(host_->user, reference.data(), lengthOf(reference), &image) == 0) {
    log(*host_, DWE_UI_LOG_WARNING, std::format("{} is no picture", reference));
    return made.set("src", Json{""}).set("width", Json{0.0}).set("height", Json{0.0});
  }
  runtime_->check(orion_set_image(runtime_->get(), source.c_str(), image.width, image.height,
                                  image.rgba, nullptr),
                  source);
  made.set("src", Json{source})
      .set("width", Json{static_cast<double>(image.drawn_width)})
      .set("height", Json{static_cast<double>(image.drawn_height)});
  host_->files->image_release(host_->user, &image);
  return made;
}

} // namespace dw_ui_modern
