#include <doctest/doctest.h>

#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>
#include <string_view>
#include <vector>

#include "../src/GameFonts.hpp"

namespace dw_ui_modern {
namespace {

std::string contentsOf(const std::filesystem::path& file) {
  std::ifstream in{file, std::ios::binary};
  REQUIRE_MESSAGE(in.good(), "run tools/build-app.sh");
  return {std::istreambuf_iterator{in}, {}};
}

// A game that keeps one font under every id but `gone`.
class Game {
public:
  Game() {
    files_.size = sizeof(dwe_ui_host_files);
    files_.read = readFile;
    files_.release = release;
    host_.user = this;
    host_.files = &files_;
    host_.log = &log_;
  }
  Game(const Game&) = delete;
  Game& operator=(const Game&) = delete;
  Game(Game&&) = delete;
  Game& operator=(Game&&) = delete;
  ~Game() = default;

  [[nodiscard]] const dwe_ui_host& host() const { return host_; }
  [[nodiscard]] const std::vector<std::string>& read() const { return read_; }
  [[nodiscard]] const std::vector<std::string>& logged() const { return logged_; }

private:
  static int readFile(void* user, const char* id, std::uint32_t length, const std::uint8_t** data,
                      std::uint64_t* bytes) {
    Game& game = *static_cast<Game*>(user);
    game.read_.emplace_back(id, length);
    *data = reinterpret_cast<const std::uint8_t*>(game.font_.data());
    *bytes = game.font_.size();
    return game.read_.back() == "gone" ? 0 : 1;
  }
  static void release(void* /*user*/, const std::uint8_t* /*data*/) {}
  static void write(void* user, std::uint32_t /*level*/, const char* text, std::uint32_t length) {
    static_cast<Game*>(user)->logged_.emplace_back(text, length);
  }

  std::string font_ = contentsOf(std::filesystem::path{DW_UI_MODERN_APP} / "fonts/noto_sans.ttf");
  dwe_ui_host_files files_{};
  dwe_ui_host_log log_{.size = sizeof(dwe_ui_host_log), .write = write};
  dwe_ui_host host_{};
  std::vector<std::string> read_;
  std::vector<std::string> logged_;
};

} // namespace

TEST_CASE("a font of the game reaches the UI when its language is chosen, and only then") {
  const std::filesystem::path folder = std::filesystem::temp_directory_path() / "dw-ui-game-fonts";
  std::filesystem::create_directories(folder);
  std::ofstream{folder / "app.js"} << "globalThis.__orionHostDeliver = () => {};";
  std::ofstream{folder / "orion.json"}
      << R"({"version": 0, "entry": "app.js", "contract": 2, "fonts": []})";
  std::ofstream{folder / "game-fonts.json"} << R"([
    {"id": "every", "family": "Every", "weight": 400},
    {"id": "first", "family": "First", "weight": 400, "language": "ja"},
    {"id": "gone", "family": "Gone", "weight": 400, "language": "ko"}])";

  Game game;
  auto runtime = Runtime::start(game.host(), folder.string(), contentsOf(DW_UI_MODERN_SCHEMA));
  REQUIRE_MESSAGE(runtime.has_value(), runtime.error());
  GameFonts fonts{folder / "game-fonts.json"};

  fonts.lend(game.host(), *runtime, "en");
  CHECK(game.read() == std::vector<std::string>{"every"});
  fonts.lend(game.host(), *runtime, "ja");
  fonts.lend(game.host(), *runtime, "ja");
  CHECK(game.read() == std::vector<std::string>{"every", "first"});
  CHECK(game.logged().empty());

  fonts.lend(game.host(), *runtime, "ko");
  CHECK(game.logged() == std::vector<std::string>{"ui: orion: the font gone is missing"});
  std::filesystem::remove_all(folder);
}

} // namespace dw_ui_modern
