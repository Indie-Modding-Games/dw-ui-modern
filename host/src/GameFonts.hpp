#pragma once

#include <dwe_ui_backend.h>

#include <cstdint>
#include <filesystem>
#include <string>
#include <string_view>
#include <vector>

#include "Runtime.hpp"

namespace dw_ui_modern {

// The fonts the screens draw with and the game keeps, as `game_fonts.json` of the app lists them.
// They are big, so each one waits for the language it writes.
class GameFonts {
public:
  explicit GameFonts(const std::filesystem::path& list);

  // Gives the runtime the fonts of `language` that it does not have yet, and those of every one.
  void lend(const dwe_ui_host& host, Runtime& runtime, std::string_view language);

private:
  struct Font {
    std::string id;
    std::string family;
    std::uint16_t weight;
    std::string language;
  };

  std::vector<Font> waiting_;
};

} // namespace dw_ui_modern
