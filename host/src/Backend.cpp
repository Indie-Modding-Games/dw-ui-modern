#include "Backend.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
#include <format>
#include <span>
#include <utility>
#include <vector>

#include "Schema.hpp"
#include "Skins.hpp"

namespace dw_ui_modern {
namespace {

// What is left of an item inside its clip, in whole pixels.
dwe_ui_rect seen(const OrionDrawItem& item) {
  const auto& [left, top, width, height] = item.rect;
  const auto& [clipLeft, clipTop, clipWidth, clipHeight] = item.clip;
  const auto whole = [](float value) { return static_cast<std::int32_t>(std::lround(value)); };
  return {.left = whole(std::max(left, clipLeft)),
          .top = whole(std::max(top, clipTop)),
          .right = whole(std::min(left + width, clipLeft + clipWidth)),
          .bottom = whole(std::min(top + height, clipTop + clipHeight))};
}

// Rounds of questions and answers within one frame, so a screen draws with what it asked for.
constexpr int Rounds = 6;
constexpr float WheelStep = 48.0F;
// A row of the lists the game moves.
constexpr float DragStep = 54.0F;

constexpr std::uint32_t LeftButton = 0;
constexpr std::uint32_t RightButton = 2;
// The finger that stands for the mouse's left button.
constexpr std::uint64_t HeldPointer = 0;
constexpr std::string_view FontList = "game_fonts.json";
constexpr const char* MinimapPicture = "host:minimap";
constexpr std::uint32_t MinimapSize = 160;
// What the game lends the UI: a figure it draws itself, shown as "host:<name>".
constexpr std::array LentPictures{"runtime/partner-portrait", "runtime/player-portrait",
                                  "runtime/medal-figure",     "runtime/save-figure",
                                  "runtime/duel-figure-you",  "runtime/duel-figure-rival"};
constexpr std::uint32_t LentSize = 1;

// The deck builder's steps come after the last one the engine's header names.
constexpr std::size_t DeckSteps = 8;
constexpr std::array<std::string_view, DWE_UI_NAV_BATTLE_SLOT4 + 1 + DeckSteps> StepNames{
    "up",
    "down",
    "left",
    "right",
    "confirm",
    "cancel",
    "menu",
    "tab_previous",
    "tab_next",
    "battle_stance_aggressive",
    "battle_stance_hold",
    "battle_stance_distance",
    "battle_stance_defend",
    "battle_slot_1",
    "battle_slot_2",
    "battle_slot_3",
    "battle_target",
    "card_charge",
    "card_redraw",
    "card_look",
    "card_menu",
    "map_zoom_in",
    "map_zoom_out",
    "map_home",
    "map_goal",
    "map_filters",
    "map_search",
    "map_legend",
    "map_friend",
    "map_back",
    "battle_slot_4",
    "deck_remove",
    "deck_side",
    "deck_filters",
    "deck_complete",
    "deck_rename",
    "deck_menu",
    "deck_page_previous",
    "deck_page_next"};

std::optional<std::uint32_t> actionOf(std::uint8_t step) {
  switch (step) {
  case DWE_UI_NAV_UP:
    return ORION_ACTION_UP;
  case DWE_UI_NAV_DOWN:
    return ORION_ACTION_DOWN;
  case DWE_UI_NAV_LEFT:
    return ORION_ACTION_LEFT;
  case DWE_UI_NAV_RIGHT:
    return ORION_ACTION_RIGHT;
  case DWE_UI_NAV_CONFIRM:
    return ORION_ACTION_ACTIVATE;
  case DWE_UI_NAV_CANCEL:
  case DWE_UI_NAV_MENU:
    return ORION_ACTION_CANCEL;
  default:
    return std::nullopt;
  }
}

std::string_view deviceName(std::uint32_t device) {
  switch (device) {
  case DWE_UI_DEVICE_GAMEPAD:
    return "gamepad";
  case DWE_UI_DEVICE_TOUCH:
    return "touch";
  default:
    return "keyboard";
  }
}

// The gamepad's family and how often the player changed the controls: another one, other prompts.
std::string controlsInUse(const dwe_ui_host& host) {
  const dwe_ui_host_input& input = *host.input;
  std::uint32_t length = 0;
  const char* family = input.gamepad_family(host.user, &length);
  const bool counts = input.size > offsetof(dwe_ui_host_input, controls_revision) &&
                      input.controls_revision != nullptr;
  return std::format("{}/{}", std::string_view{family, length},
                     counts ? input.controls_revision(host.user) : 0);
}

} // namespace

std::expected<std::unique_ptr<Backend>, std::string> Backend::create(const dwe_ui_host& host,
                                                                     const dwe_ui_create& config) {
  std::expected<Bundle, std::string> bundle =
      Bundle::open(host, std::string_view{config.pack_folder, config.pack_folder_len});
  if (!bundle) {
    return std::unexpected{std::move(bundle.error())};
  }
  std::expected<Runtime, std::string> runtime =
      Runtime::start(host, bundle->path().string(), hostSchema(Contract{*host.contract}));
  if (!runtime) {
    return std::unexpected{std::move(runtime.error())};
  }
  return std::unique_ptr<Backend>{new Backend{host, std::move(*bundle), std::move(*runtime)}};
}

Backend::Backend(const dwe_ui_host& host, Bundle bundle, Runtime runtime)
    : host_{&host}, contract_{*host.contract}, bundle_{std::move(bundle)},
      runtime_{std::move(runtime)}, fonts_{bundle_.path() / FontList},
      screens_{host, contract_, runtime_}, bridge_{host, contract_, runtime_, screens_},
      painter_{host} {
  std::uint32_t picture = 0;
  runtime_.check(
      orion_set_image(runtime_.get(), MinimapPicture, MinimapSize, MinimapSize, nullptr, &picture),
      MinimapPicture);
  painter_.setMinimapImage(picture);
  for (const char* name : LentPictures) {
    const std::string source = std::format("host:{}", name);
    runtime_.check(
        orion_set_image(runtime_.get(), source.c_str(), LentSize, LentSize, nullptr, &picture),
        source);
    painter_.setLentImage(picture, name);
  }
  runtime_.setState("host.map", Json{""});
}

void Backend::setLook(const dwe_ui_look& look) {
  look_ = look;
  applySize();
  runtime_.check(orion_set_reduced_motion(runtime_.get(), look.reduced_motion != 0), "motion");
  fonts_.lend(*host_, runtime_, look.language);
  publishLook();
}

void Backend::applySize() {
  unit_ = unitOf(look_.width, look_.height, look_.scale, fit_);
  runtime_.check(orion_set_viewport(runtime_.get(), static_cast<float>(look_.width) / unit_,
                                    static_cast<float>(look_.height) / unit_, unit_),
                 "viewport");
}

void Backend::fitScreens() {
  const Fit fit = screens_.anyOpen(fillsWindow) ? Fit::Window : menuFit();
  if (std::exchange(fit_, fit) != fit) {
    applySize();
    publishLook();
  }
}

bool Backend::setSkin(std::string_view id) {
  if (!std::ranges::contains(KnownSkins, id)) {
    return false;
  }
  *std::ranges::copy(id, std::ranges::begin(look_.skin)).out = '\0';
  publishLook();
  return true;
}

void Backend::publishLook() {
  Json state = Json::object();
  state.set("width", Json{static_cast<double>(static_cast<float>(look_.width) / unit_)})
      .set("height", Json{static_cast<double>(static_cast<float>(look_.height) / unit_)})
      .set("unit", Json{static_cast<double>(unit_)})
      .set("language", Json{std::string_view{look_.language}})
      .set("skin", Json{std::string_view{look_.skin}})
      .set("textFont", Json{static_cast<double>(look_.text_font)});
  runtime_.setState("host.look", state);
  painter_.minimap().setSkin(look_.skin);
  repaint_ = true;
}

bool Backend::event(const dwe_ui_event& event) {
  if (event.type == DWE_UI_EV_POINTER_MOVE || event.type == DWE_UI_EV_TOUCH_START ||
      event.type == DWE_UI_EV_TOUCH_MOVE) {
    pointer_ = {static_cast<float>(event.x) / unit_, static_cast<float>(event.y) / unit_};
  }
  OrionRuntime* runtime = runtime_.get();
  const auto [x, y] = pointer_;
  switch (event.type) {
  case DWE_UI_EV_POINTER_MOVE:
    return pointerMoved();
  case DWE_UI_EV_POINTER_DOWN:
    return event.button == LeftButton ? press(HeldPointer) : otherButton(event.button);
  case DWE_UI_EV_POINTER_UP:
    if (event.button != LeftButton) {
      return screens_.topModal().has_value();
    }
    return release(HeldPointer) || screens_.topModal();
  case DWE_UI_EV_WHEEL:
    if (orion_scroll(runtime, x, y, static_cast<float>(-event.dx) * WheelStep,
                     static_cast<float>(-event.dy) * WheelStep)) {
      return true;
    }
    if (event.dy != 0) {
      turnWheel(event.dy < 0);
    }
    return screens_.topModal().has_value();
  case DWE_UI_EV_TOUCH_START:
    return press(event.finger);
  case DWE_UI_EV_TOUCH_MOVE:
    drag(event.finger);
    return pressed_;
  case DWE_UI_EV_TOUCH_END:
    return release(event.finger);
  case DWE_UI_EV_TOUCH_CANCEL:
    dragged_.reset();
    runtime_.check(orion_touch_cancel(runtime, event.finger), "touch");
    return std::exchange(pressed_, false);
  case DWE_UI_EV_TEXT:
    runtime_.check(orion_text_input(runtime, std::string{event.text, event.text_len}.c_str()),
                   "text");
    return true;
  case DWE_UI_EV_FOCUS_LOST:
    forgetPointer();
    return false;
  default:
    return false;
  }
}

bool Backend::pointerMoved() {
  OrionRuntime* runtime = runtime_.get();
  if (!std::exchange(pointerKnown_, true)) {
    runtime_.check(orion_pointer_rest(runtime, pointer_.x, pointer_.y), "pointer");
    return true; // nor do the prompts switch to the mouse
  }
  if (dragged_) {
    drag(HeldPointer);
    return true;
  }
  bool over = false;
  runtime_.check(orion_pointer_move(runtime, pointer_.x, pointer_.y, &over), "pointer");
  return pressed_ || takes(over);
}

// The game tells of a finger as of the mouse, so both scroll the list they drag over.
bool Backend::press(std::uint64_t finger) {
  bool over = false;
  runtime_.check(orion_touch_start(runtime_.get(), finger, pointer_.x, pointer_.y, &over), "touch");
  if (!dragged_) {
    dragged_ = pointer_.y;
  }
  return pressed_ = takes(over);
}

bool Backend::release(std::uint64_t finger) {
  dragged_.reset();
  runtime_.check(orion_touch_end(runtime_.get(), finger, pointer_.x, pointer_.y), "touch");
  if (finger == HeldPointer && device_ != DWE_UI_DEVICE_TOUCH) {
    runtime_.check(orion_pointer_move(runtime_.get(), pointer_.x, pointer_.y, nullptr), "pointer");
  }
  return std::exchange(pressed_, false);
}

bool Backend::otherButton(std::uint32_t button) {
  if (!screens_.topModal()) {
    return false;
  }
  if (button == RightButton) {
    step(DWE_UI_NAV_CANCEL);
  }
  return true;
}

void Backend::turnWheel(bool down) {
  Json payload = Json::object();
  payload.set("down", Json{down});
  runtime_.emit("host.wheel", payload);
}

void Backend::followList() {
  std::array<float, 4> window{};
  std::array<float, 4> start{};
  const bool listed = orion_box_by_class(runtime_.get(), "side-window", window.data()) &&
                      orion_box_by_class(runtime_.get(), "side-start", start.data()) &&
                      window[3] > 0.0F;
  const float pages = listed ? std::max(0.0F, (window[1] - start[1]) / window[3]) : 0.0F;
  if (std::exchange(scrolled_, pages) != pages) {
    runtime_.setState("host.scrolled", Json{static_cast<double>(pages)});
  }
}

void Backend::drag(std::uint64_t finger) {
  runtime_.check(orion_touch_move(runtime_.get(), finger, pointer_.x, pointer_.y), "touch");
  if (!dragged_) {
    return;
  }
  for (float moved = pointer_.y - *dragged_; std::abs(moved) >= DragStep;
       moved = pointer_.y - *dragged_) {
    *dragged_ += std::copysign(DragStep, moved);
    turnWheel(moved < 0.0F);
  }
}

void Backend::forgetPointer() {
  constexpr float Outside = -1.0F;
  runtime_.check(orion_touch_cancel(runtime_.get(), HeldPointer), "touch");
  runtime_.check(orion_pointer_move(runtime_.get(), Outside, Outside, nullptr), "pointer");
  dragged_.reset();
  pressed_ = false;
  pointerKnown_ = false;
}

bool Backend::takes(bool over) const {
  return over || screens_.topModal().has_value();
}

void Backend::tick(std::span<const std::uint8_t> steps, std::uint32_t device) {
  captured_ = false;
  if (device_ != device) {
    device_ = device;
    runtime_.setState("host.device", Json{deviceName(device)});
  }
  if (std::string controls = controlsInUse(*host_); controls_ != controls) {
    runtime_.setState("host.controls", Json{std::string_view{controls}});
    controls_ = std::move(controls);
  }
  for (const std::uint8_t each : steps) {
    if (!directionsFree_ || each > DWE_UI_NAV_RIGHT) {
      step(each);
    }
  }
}

// Confirm and cancel always sound, a direction when it moved the focus.
void Backend::step(std::uint8_t step) {
  const std::optional<std::uint32_t> top = screens_.topModal();
  if (!top) {
    if (step == DWE_UI_NAV_MENU && !menuShut_ && menu_) {
      screens_.open(*menu_, true, {});
      captured_ = true;
    }
    return;
  }
  captured_ = true;
  const bool back = step == DWE_UI_NAV_CANCEL || step == DWE_UI_NAV_MENU;
  if (back || step == DWE_UI_NAV_CONFIRM) {
    host_->game->cue(host_->user, back ? DWE_UI_CUE_CANCEL : DWE_UI_CUE_CONFIRM);
  }
  if (back && !screens_.isKnown(*top)) {
    screens_.close(*top);
    return;
  }
  if (const std::optional<std::uint32_t> action = actionOf(step)) {
    bool taken = false;
    runtime_.check(orion_action(runtime_.get(), *action, &taken), "action");
    if (taken && step <= DWE_UI_NAV_RIGHT) {
      host_->game->cue(host_->user, DWE_UI_CUE_MOVE);
    }
  }
  if (step < StepNames.size()) {
    Json payload = Json::object();
    payload.set("step", Json{StepNames[step]});
    runtime_.emit("host.step", payload);
  }
}

void Backend::update(double seconds) {
  fitScreens();
  bridge_.publishSettings();
  bridge_.loadWaiting();
  for (int round = 0; round < Rounds; ++round) {
    repaint_ = runtime_.update(seconds * 1000.0) || repaint_;
    if (bridge_.serve() == 0) {
      break;
    }
  }
  repaint_ = painter_.takeLent() || repaint_;
  repaint_ = painter_.minimap().takePainting() || repaint_;
  if (!std::exchange(repaint_, false)) {
    return;
  }
  followList();
  std::size_t count = 0;
  const OrionDrawItem* items = orion_display_list(runtime_.get(), &count, nullptr, nullptr);
  std::size_t glyphs = 0;
  const OrionGlyphUpload* newGlyphs = orion_take_glyph_uploads(runtime_.get(), &glyphs);
  std::size_t images = 0;
  const OrionImageUpload* newImages = orion_take_image_uploads(runtime_.get(), &images);
  painter_.addGlyphs({newGlyphs, glyphs});
  painter_.addImages({newImages, images}, {items, count});
  painter_.paint({items, count}, unit_);
}

dwe_ui_draw_list Backend::drawList() const {
  const std::vector<dwe_ui_draw>& draws = painter_.draws();
  return {.size = sizeof(dwe_ui_draw_list),
          .count = static_cast<std::uint32_t>(draws.size()),
          .draws = draws.data()};
}

void Backend::setMenu(std::uint32_t screen) {
  menu_ = contract_.screen(screen).empty() ? std::nullopt : std::optional{screen};
}

void Backend::setMinimap(const dwe_ui_minimap_grid& grid, std::uint32_t mapName) {
  painter_.minimap().setGrid(grid);
  std::uint32_t length = 0;
  const char* key = mapName == 0
                        ? nullptr
                        : host_->game->id_text(host_->user, DWE_UI_V_TEXTKEY, mapName, &length);
  runtime_.setState("host.map",
                    Json{key == nullptr ? std::string_view{} : std::string_view{key, length}});
  repaint_ = true;
}

void Backend::setMarkers(const dwe_ui_marker& player, const dwe_ui_marker* partner,
                         std::span<const dwe_ui_marker> enemies,
                         std::span<const dwe_ui_marker> items) {
  repaint_ = painter_.minimap().setMarkers(player, partner, enemies, items) || repaint_;
}

void Backend::setMarks(std::span<const dwe_ui_minimap_mark> marks) {
  painter_.minimap().setMarks(marks);
  repaint_ = true;
}

void Backend::setImage(std::string_view name, const dwe_ui_image& image) {
  const std::string source = std::format("host:{}", name);
  runtime_.check(orion_set_image(runtime_.get(), source.c_str(), image.width, image.height,
                                 image.rgba, nullptr),
                 source);
}

dwe_ui_rect Backend::pixels(std::span<const float, 4> box) const {
  const auto whole = [this](float value) {
    return static_cast<std::int32_t>(std::lround(value * unit_));
  };
  return {.left = whole(box[0]),
          .top = whole(box[1]),
          .right = whole(box[0] + box[2]),
          .bottom = whole(box[1] + box[3])};
}

std::optional<dwe_ui_rect> Backend::editingField() const {
  std::array<float, 4> box{};
  return orion_text_input_rect(runtime_.get(), box.data()) ? std::optional{pixels(box)}
                                                           : std::nullopt;
}

std::optional<dwe_ui_rect> Backend::boxOf(const char* className) const {
  std::array<float, 4> box{};
  return orion_box_by_class(runtime_.get(), className, box.data()) ? std::optional{pixels(box)}
                                                                   : std::nullopt;
}

std::vector<dwe_ui_rect> Backend::drawnBeside(const char* className) const {
  std::vector<dwe_ui_rect> drawn;
  const std::optional<dwe_ui_rect> own = boxOf(className);
  if (!own) {
    return drawn;
  }
  std::size_t count = 0;
  const OrionDrawItem* items = orion_display_list(runtime_.get(), &count, nullptr, nullptr);
  for (const OrionDrawItem& item : std::span{items, count}) {
    const bool painted = item.color[3] > 0.0F || (item.border_color[3] > 0.0F &&
                                                  std::ranges::max(item.border_widths) > 0.0F);
    if (item.kind == ORION_DRAW_KIND_GLYPH || !painted) {
      continue;
    }
    const dwe_ui_rect box = seen(item);
    const bool inside = box.left >= own->left && box.top >= own->top && box.right <= own->right &&
                        box.bottom <= own->bottom;
    const bool backdrop = box.left <= 0 && box.top <= 0 &&
                          box.right >= static_cast<std::int32_t>(look_.width) &&
                          box.bottom >= static_cast<std::int32_t>(look_.height);
    if (box.left < box.right && box.top < box.bottom && !inside && !backdrop) {
      drawn.push_back(box);
    }
  }
  return drawn;
}

std::string_view Backend::textOf(const char* className) const {
  const char* text = orion_text_by_class(runtime_.get(), className);
  return text == nullptr ? std::string_view{} : std::string_view{text};
}

} // namespace dw_ui_modern
