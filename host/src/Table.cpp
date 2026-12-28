#include <DweUiBackend.hpp>

#include <algorithm>
#include <ranges>
#include <string>
#include <vector>

#include "Backend.hpp"
#include "Skins.hpp"

namespace dw_ui_modern {
namespace {

using dwe::ui_backend::writeError;

Backend& self(dwe_ui_backend* backend) {
  return *reinterpret_cast<Backend*>(backend);
}

const Backend& self(const dwe_ui_backend* backend) {
  return *reinterpret_cast<const Backend*>(backend);
}

int create(const dwe_ui_host* host, const dwe_ui_create* config, dwe_ui_backend** out, char* error,
           std::uint32_t capacity) {
  if (host->contract == nullptr || host->game == nullptr || host->files == nullptr ||
      host->text == nullptr || host->input == nullptr || host->gfx == nullptr) {
    writeError("this UI needs every table of the host", error, capacity);
    return 0;
  }
  auto made = Backend::create(*host, *config);
  if (!made) {
    writeError(made.error(), error, capacity);
    return 0;
  }
  *out = reinterpret_cast<dwe_ui_backend*>(made->release());
  return 1;
}

void destroy(dwe_ui_backend* backend) {
  std::unique_ptr<Backend> owned{&self(backend)};
}

int event(dwe_ui_backend* backend, const dwe_ui_event* event) {
  return self(backend).event(*event) ? 1 : 0;
}

void tick(dwe_ui_backend* backend, const std::uint8_t* steps, std::uint32_t count,
          std::uint32_t device, double /*seconds*/) {
  self(backend).tick({steps, count}, device);
}

void settingsChanged(dwe_ui_backend* backend, const dwe_ui_key* keys, std::uint32_t count) {
  self(backend).bridge().settingsChanged({keys, count});
}

std::uint32_t fireEvent(dwe_ui_backend* backend, dwe_ui_key event, const dwe_ui_field* fields,
                        std::uint32_t count) {
  self(backend).bridge().fireEvent(event, {fields, count});
  return 1;
}

void update(dwe_ui_backend* backend, double seconds) {
  self(backend).update(seconds);
}

int drawList(dwe_ui_backend* backend, dwe_ui_draw_list* out) {
  *out = self(backend).drawList();
  return 1;
}

int capturesInput(const dwe_ui_backend* backend) {
  return self(backend).capturesInput() ? 1 : 0;
}

int hasModal(const dwe_ui_backend* backend) {
  return self(backend).screens().topModal() ? 1 : 0;
}

void directionsFree(dwe_ui_backend* backend, int free) {
  self(backend).setDirectionsFree(free != 0);
}

std::uint32_t promptActions(const dwe_ui_backend* /*backend*/, std::uint8_t* /*out*/,
                            std::uint32_t /*capacity*/) {
  return 0;
}

int give(const std::optional<dwe_ui_rect>& rect, dwe_ui_rect* out) {
  *out = rect.value_or(dwe_ui_rect{});
  return rect ? 1 : 0;
}

std::uint32_t give(std::string_view text, char* out, std::uint32_t capacity) {
  if (text.size() <= capacity) {
    std::ranges::copy(text, out);
  }
  return static_cast<std::uint32_t>(text.size());
}

int editingField(const dwe_ui_backend* backend, dwe_ui_rect* out) {
  return give(self(backend).editingField(), out);
}

int open(dwe_ui_backend* backend, std::uint32_t screen, int modal, const dwe_ui_field* arguments,
         std::uint32_t count) {
  self(backend).screens().open(screen, modal != 0, {arguments, count});
  return 1;
}

void close(dwe_ui_backend* backend, std::uint32_t screen) {
  self(backend).screens().close(screen);
}

int isOpen(const dwe_ui_backend* backend, std::uint32_t screen) {
  return self(backend).screens().isOpen(screen) ? 1 : 0;
}

void setMenuScreen(dwe_ui_backend* backend, std::uint32_t screen) {
  self(backend).setMenu(screen);
}

void setMenuShut(dwe_ui_backend* backend, int shut) {
  self(backend).setMenuShut(shut != 0);
}

void setLook(dwe_ui_backend* backend, const dwe_ui_look* look) {
  self(backend).setLook(*look);
}

std::uint32_t skins(const dwe_ui_backend* /*backend*/, char* out, std::uint32_t capacity) {
  return give(OfferedSkins, out, capacity);
}

int setSkin(dwe_ui_backend* backend, const char* id, std::uint32_t length) {
  return self(backend).setSkin({id, length}) ? 1 : 0;
}

void minimap(dwe_ui_backend* backend, const dwe_ui_minimap_grid* grid, std::uint32_t mapName) {
  self(backend).setMinimap(*grid, mapName);
}

void markers(dwe_ui_backend* backend, const dwe_ui_marker* player, const dwe_ui_marker* partner,
             const dwe_ui_marker* enemies, std::uint32_t enemyCount, const dwe_ui_marker* items,
             std::uint32_t itemCount) {
  self(backend).setMarkers(*player, partner, {enemies, enemyCount}, {items, itemCount});
}

void marks(dwe_ui_backend* backend, const dwe_ui_minimap_mark* marks, std::uint32_t count) {
  self(backend).setMarks({marks, count});
}

std::uint32_t setImage(dwe_ui_backend* backend, const char* name, std::uint32_t length,
                       const dwe_ui_image* image) {
  self(backend).setImage({name, length}, *image);
  return 1;
}

void setSplit(dwe_ui_backend* /*backend*/, int /*enabled*/, std::uint32_t /*home*/, int /*fan*/) {}

// The elements of a screen have their id as a class, which is what the runtime finds.
int elementRect(const dwe_ui_backend* backend, const char* /*screen*/, const char* id,
                dwe_ui_rect* out) {
  return give(self(backend).boxOf(id), out);
}

// The box of a screen has its name with hyphens as a class.
std::uint32_t drawnRects(const dwe_ui_backend* backend, const char* exceptScreen, dwe_ui_rect* out,
                         std::uint32_t capacity) {
  std::string className{exceptScreen};
  std::ranges::replace(className, '_', '-');
  const std::vector<dwe_ui_rect> drawn = self(backend).drawnBeside(className.c_str());
  std::ranges::copy(drawn | std::views::take(capacity), out);
  return static_cast<std::uint32_t>(drawn.size());
}

std::uint32_t text(const dwe_ui_backend* backend, const char* /*screen*/, const char* id, char* out,
                   std::uint32_t capacity) {
  return give(self(backend).textOf(id), out, capacity);
}

constexpr dwe_ui_frame_api Frame{.size = sizeof(dwe_ui_frame_api),
                                 .event = event,
                                 .tick = tick,
                                 .settings_changed = settingsChanged,
                                 .fire_event = fireEvent,
                                 .update = update,
                                 .draw_list = drawList,
                                 .captures_input = capturesInput,
                                 .has_modal = hasModal,
                                 .directions_free = directionsFree,
                                 .prompt_actions = promptActions,
                                 .editing_field = editingField};

constexpr dwe_ui_screen_api ScreensTable{.size = sizeof(dwe_ui_screen_api),
                                         .open = open,
                                         .close = close,
                                         .is_open = isOpen,
                                         .set_menu_screen = setMenuScreen,
                                         .set_menu_shut = setMenuShut};

constexpr dwe_ui_look_api Look{
    .size = sizeof(dwe_ui_look_api), .set_look = setLook, .skins = skins, .set_skin = setSkin};

constexpr dwe_ui_hud_api Hud{.size = sizeof(dwe_ui_hud_api),
                             .minimap = minimap,
                             .markers = markers,
                             .set_image = setImage,
                             .set_split = setSplit,
                             .minimap_marks = marks};

constexpr dwe_ui_dev_api Dev{.size = sizeof(dwe_ui_dev_api),
                             .reload_changed = nullptr,
                             .element_rect = elementRect,
                             .drawn_rects = drawnRects,
                             .text = text,
                             .overflowing_texts = nullptr,
                             .eval = nullptr};

constexpr dwe_ui_backend_api Table{
    .size = sizeof(dwe_ui_backend_api),
    .info = {.size = sizeof(dwe_ui_backend_info),
             .abi = dwe::ui_backend::Abi,
             .name = "orion",
             .version = "0.1.0",
             .ui_api = {.minimum = {.major = 0, .minor = 59, .patch = 0},
                        .below = {.major = 1, .minor = 0, .patch = 0}},
             .contract_hash = 0,
             .requires_caps = DWE_UI_CAP_FILES,
             .uses_caps = DWE_UI_CAP_GPU_DRAW,
             .provides = DWE_UI_PROVIDES_INSPECT | DWE_UI_PROVIDES_SKINS},
    .create = create,
    .destroy = destroy,
    .frame = &Frame,
    .screens = &ScreensTable,
    .look = &Look,
    .hud = &Hud,
    .addons = nullptr,
    .dev = &Dev,
    .file_ready = nullptr,
    .extension = nullptr};

} // namespace
} // namespace dw_ui_modern

extern "C" int dwe_ui_backend_entry_orion(std::uint32_t hostAbi, const dwe_ui_host* /*host*/,
                                          const dwe_ui_backend_api** out, char* error,
                                          std::uint32_t capacity) {
  if ((hostAbi >> 16U) != DWE_UI_ABI_MAJOR) {
    dwe::ui_backend::writeError("the host speaks another ABI", error, capacity);
    return 1;
  }
  *out = &dw_ui_modern::Table;
  return 0;
}
