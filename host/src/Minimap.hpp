#pragma once

#include <dwe_ui_backend.h>

#include <atomic>
#include <memory>
#include <optional>
#include <span>
#include <string_view>
#include <thread>
#include <vector>

#include "Atlas.hpp"
#include "MapGround.hpp"
#include "MapPaint.hpp"
#include "Mesh.hpp"
#include "MinimapLook.hpp"
#include "MinimapMarks.hpp"

namespace dw_ui_modern {

// A mark in world units: where it is and which way it looks.
struct MapMark {
  MarkShape shape = MarkShape::Player;
  float x = 0.0F;
  float z = 0.0F;
  float facingX = 0.0F;
  float facingZ = -1.0F;
  // Out of view it waits on the rim, and is not hidden.
  bool pinned = false;

  bool operator==(const MapMark&) const = default;
};

// The disc of the map, north-up, that `host:minimap` shows: the host draws it in the picture's box,
// so a moving player costs no script.
class Minimap {
public:
  explicit Minimap(const dwe_ui_host& host) : host_{&host} {}
  Minimap(const Minimap&) = delete;
  Minimap& operator=(const Minimap&) = delete;
  Minimap(Minimap&&) = delete;
  Minimap& operator=(Minimap&&) = delete;
  ~Minimap();

  void setSkin(std::string_view skin) { look_ = &minimapLookOf(skin); }
  void setGrid(const dwe_ui_minimap_grid& grid);
  // Whether the picture changed.
  bool setMarkers(const dwe_ui_marker& player, const dwe_ui_marker* partner,
                  std::span<const dwe_ui_marker> enemies, std::span<const dwe_ui_marker> items);
  void setMarks(std::span<const dwe_ui_minimap_mark> marks);
  // Whether the ground's painting is ready since the last time.
  bool takePainting();
  void draw(Mesh& mesh, Atlas& atlas, const Box& box, float unit, float opacity);

private:
  struct Work {
    Image image;
    std::atomic<bool> done = false;
  };

  void drop();
  // Has the ground painted for a disc of this radius, unless it is.
  void paint(float radius);
  void ground(Mesh& mesh, Point centre, float radius, Point eye, float opacity) const;
  void mark(Mesh& mesh, Atlas& atlas, const MapMark& mark, Point centre, float radius, Point eye,
            float unit, float opacity) const;

  const dwe_ui_host* host_;
  const MinimapLook* look_ = &RetroMinimap;
  std::shared_ptr<const MapGrid> grid_;
  std::optional<MapStage> stage_;
  dwe_ui_tex picture_ = 0;
  // What the picture is painted as, or being.
  std::optional<GroundStyle> style_;
  int pixelsPerCell_ = 0;
  std::shared_ptr<Work> work_;
  std::jthread painter_;
  // From the ground up, the player last.
  std::vector<MapMark> places_;
  std::vector<MapMark> characters_;
};

} // namespace dw_ui_modern
