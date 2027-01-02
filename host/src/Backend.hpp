#pragma once

#include <dwe_ui_backend.h>

#include <expected>
#include <memory>
#include <optional>
#include <span>
#include <string>
#include <string_view>

#include "Bridge.hpp"
#include "Bundle.hpp"
#include "Contract.hpp"
#include "Fit.hpp"
#include "GameFonts.hpp"
#include "Painter.hpp"
#include "Runtime.hpp"
#include "Screens.hpp"

namespace dw_ui_modern {

// The UI the game runs: Orion with the bundle of a UI pack, over the game's tables.
class Backend {
public:
  [[nodiscard]] static std::expected<std::unique_ptr<Backend>, std::string>
  create(const dwe_ui_host& host, const dwe_ui_create& config);

  void setLook(const dwe_ui_look& look);
  // False for a skin that the screens do not know.
  [[nodiscard]] bool setSkin(std::string_view id);
  [[nodiscard]] bool event(const dwe_ui_event& event);
  void tick(std::span<const std::uint8_t> steps, std::uint32_t device);
  void update(double seconds);
  [[nodiscard]] dwe_ui_draw_list drawList() const;
  [[nodiscard]] bool capturesInput() const { return captured_ || screens_.topModal(); }
  void setDirectionsFree(bool free) { directionsFree_ = free; }
  void setMenu(std::uint32_t screen);
  void setMenuShut(bool shut) { menuShut_ = shut; }
  void setMinimap(const dwe_ui_minimap_grid& grid, std::uint32_t mapName);
  void setMarkers(const dwe_ui_marker& player, const dwe_ui_marker* partner,
                  std::span<const dwe_ui_marker> enemies, std::span<const dwe_ui_marker> items);
  void setMarks(std::span<const dwe_ui_minimap_mark> marks);
  void setImage(std::string_view name, const dwe_ui_image& image);

  [[nodiscard]] Screens& screens() { return screens_; }
  [[nodiscard]] const Screens& screens() const { return screens_; }
  [[nodiscard]] Bridge& bridge() { return bridge_; }
  // A box of the runtime in pixels: the field being written, or the first element of a class.
  [[nodiscard]] std::optional<dwe_ui_rect> editingField() const;
  [[nodiscard]] std::optional<dwe_ui_rect> boxOf(const char* className) const;
  // The boxes of what is drawn, without an element and all it holds; none while it is not there.
  [[nodiscard]] std::vector<dwe_ui_rect> drawnBeside(const char* className) const;
  [[nodiscard]] std::string_view textOf(const char* className) const;

private:
  Backend(const dwe_ui_host& host, Bundle bundle, Runtime runtime);
  void step(std::uint8_t step);
  [[nodiscard]] bool pointerMoved();
  [[nodiscard]] bool press(std::uint64_t finger);
  [[nodiscard]] bool release(std::uint64_t finger);
  // The right button goes back in a window.
  [[nodiscard]] bool otherButton(std::uint32_t button);
  void turnWheel(bool down);
  // Over a list the game moves by itself a drag turns the wheel, a row at a time.
  void drag(std::uint64_t finger);
  // Tells the app how many times its own height a list with a side bar has scrolled.
  void followList();
  void publishLook();
  void applySize();
  // Takes the size that the open screens are drawn for.
  void fitScreens();
  // Whether the UI keeps the pointer: all of it in a window, what reacts in the field.
  [[nodiscard]] bool takes(bool over) const;
  // The window lost the input: nothing stays pressed, and the next movement only says where the
  // mouse is.
  void forgetPointer();
  [[nodiscard]] dwe_ui_rect pixels(std::span<const float, 4> box) const;

  const dwe_ui_host* host_;
  Contract contract_;
  Bundle bundle_;
  Runtime runtime_;
  GameFonts fonts_;
  Screens screens_;
  Bridge bridge_;
  Painter painter_;
  dwe_ui_look look_{};
  Fit fit_ = menuFit();
  float unit_ = 1.0F;
  Point pointer_;
  // Where the drag last turned the wheel.
  std::optional<float> dragged_;
  float scrolled_ = 0.0F;
  bool pressed_ = false;
  bool pointerKnown_ = false;
  std::optional<std::uint32_t> menu_;
  std::optional<std::uint32_t> device_;
  std::optional<std::string> controls_;
  bool menuShut_ = false;
  bool directionsFree_ = false;
  bool captured_ = false;
  bool repaint_ = true;
};

} // namespace dw_ui_modern
