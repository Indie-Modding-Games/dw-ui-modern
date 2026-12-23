#pragma once

#include <cstddef>
#include <cstdint>
#include <deque>
#include <functional>
#include <string>
#include <utility>

namespace dw_ui_modern {

// The pictures the scripts ask for, spread over frames: a screen that opens with many large ones
// would otherwise hold the game for as long as decoding them all takes.
class PictureQueue {
public:
  struct Wanted {
    std::uint64_t command = 0;
    std::string reference;
  };
  using Measure = std::function<std::size_t(const std::string& reference)>;
  using Load = std::function<void(const Wanted& picture)>;

  // Decoding a megatexel takes some 25 ms, so a card and its face fit in a frame.
  static constexpr std::size_t TexelsPerFrame = 512UZ * 1024;

  PictureQueue(Measure texels, Load load) : texels_{std::move(texels)}, load_{std::move(load)} {}

  // Loads those that waited, in order; the first one always, however large it is.
  void startFrame();
  // Loads the picture now if it still fits in the frame.
  void want(Wanted picture);

private:
  Measure texels_;
  Load load_;
  std::deque<Wanted> waiting_;
  std::size_t room_ = 0;
};

} // namespace dw_ui_modern
