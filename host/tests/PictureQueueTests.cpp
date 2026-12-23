#include <doctest/doctest.h>

#include <map>
#include <string>
#include <utility>
#include <vector>

#include "../src/PictureQueue.hpp"

namespace dw_ui_modern {
namespace {

using Names = std::vector<std::string>;

constexpr std::size_t Frame = PictureQueue::TexelsPerFrame;

class Loaded {
public:
  void want(const std::string& reference) {
    queue_.want({.command = 1, .reference = reference});
  }
  Names frame() {
    queue_.startFrame();
    return take();
  }
  Names take() { return std::exchange(names_, {}); }

private:
  std::map<std::string, std::size_t> sizes_{
      {"icon", 1024}, {"card", Frame * 3 / 4}, {"table", Frame * 4}};
  Names names_;
  PictureQueue queue_{[this](const std::string& reference) { return sizes_.at(reference); },
                      [this](const PictureQueue::Wanted& picture) {
                        names_.push_back(picture.reference);
                      }};
};

TEST_CASE("the pictures that fit in a frame load at once") {
  Loaded loaded;
  CHECK(loaded.frame().empty());
  loaded.want("icon");
  loaded.want("card");
  CHECK(loaded.take() == Names{"icon", "card"});
}

TEST_CASE("the pictures that do not fit wait for the next frames, in order") {
  Loaded loaded;
  loaded.frame();
  for (const char* each : {"table", "card", "card", "icon"}) {
    loaded.want(each);
  }
  CHECK(loaded.take().empty());
  CHECK(loaded.frame() == Names{"table"});
  CHECK(loaded.frame() == Names{"card"});
  CHECK(loaded.frame() == Names{"card", "icon"});
  CHECK(loaded.frame().empty());
}

} // namespace
} // namespace dw_ui_modern
