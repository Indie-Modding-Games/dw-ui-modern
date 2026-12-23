#pragma once

#include <dwe_ui_host.h>
#include <orion.h>

#include <cstdint>
#include <map>
#include <span>
#include <vector>

namespace dw_ui_modern {

// The textures of the runtime's pictures. How a picture shrinks depends on how it is shown, so it
// is settled by the frames that show it and not when its texels arrive.
class Pictures {
public:
  struct Picture {
    dwe_ui_tex texture = 0;
    float width = 1.0F;
    float height = 1.0F;
  };

  explicit Pictures(const dwe_ui_host& host) : host_{&host} {}
  Pictures(const Pictures&) = delete;
  Pictures& operator=(const Pictures&) = delete;
  Pictures(Pictures&&) = delete;
  Pictures& operator=(Pictures&&) = delete;
  ~Pictures();

  void add(std::span<const OrionImageUpload> images);
  // Makes the textures of what a frame shows.
  void show(std::span<const OrionDrawItem> items);
  // Null while no frame has shown it.
  [[nodiscard]] const Picture* find(std::uint32_t image) const;

private:
  void drop(std::uint32_t image);

  const dwe_ui_host* host_;
  std::map<std::uint32_t, Picture> made_;
  // The texels of the pictures that no frame has shown whole or in large pieces.
  std::map<std::uint32_t, std::vector<std::uint8_t>> unsettled_;
};

} // namespace dw_ui_modern
