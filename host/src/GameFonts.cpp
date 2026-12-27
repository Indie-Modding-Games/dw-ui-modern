#include "GameFonts.hpp"

#include <algorithm>
#include <format>
#include <fstream>
#include <iterator>
#include <optional>
#include <span>

#include "Json.hpp"

namespace dw_ui_modern {
namespace {

constexpr double NormalWeight = 400.0;

double weightOf(const Json& font) {
  const Json* weight = font.find("weight");
  const double* number = weight != nullptr ? weight->number() : nullptr;
  return number != nullptr ? *number : NormalWeight;
}

} // namespace

GameFonts::GameFonts(const std::filesystem::path& list) {
  std::ifstream in{list, std::ios::binary};
  const std::optional<Json> fonts = Json::parse(
      std::string{std::istreambuf_iterator<char>{in}, std::istreambuf_iterator<char>{}});
  if (!fonts || fonts->list() == nullptr) {
    return;
  }
  for (const Json& font : *fonts->list()) {
    waiting_.push_back({.id = std::string{font.text("id")},
                        .family = std::string{font.text("family")},
                        .weight = static_cast<std::uint16_t>(weightOf(font)),
                        .language = std::string{font.text("language")}});
  }
}

void GameFonts::lend(const dwe_ui_host& host, Runtime& runtime, std::string_view language) {
  std::erase_if(waiting_, [&](const Font& font) {
    if (!font.language.empty() && font.language != language) {
      return false;
    }
    const std::uint8_t* data = nullptr;
    std::uint64_t bytes = 0;
    if (host.files->read(host.user, font.id.data(), static_cast<std::uint32_t>(font.id.size()),
                         &data, &bytes) == 0) {
      log(host, DWE_UI_LOG_WARNING, std::format("the font {} is missing", font.id));
      return true;
    }
    runtime.addFont(std::span{data, static_cast<std::size_t>(bytes)}, font.family, font.weight);
    host.files->release(host.user, data);
    return true;
  });
}

} // namespace dw_ui_modern
