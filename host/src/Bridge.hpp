#pragma once

#include <dwe_ui_backend.h>

#include <map>
#include <optional>
#include <set>
#include <span>
#include <string>
#include <string_view>
#include <vector>

#include "Contract.hpp"
#include "PictureQueue.hpp"
#include "Runtime.hpp"
#include "Screens.hpp"

namespace dw_ui_modern {

// What passes between the game's tables and the UI's scripts: settings and events one way,
// commands and questions the other.
class Bridge {
public:
  Bridge(const dwe_ui_host& host, const Contract& contract, Runtime& runtime, Screens& screens);
  Bridge(const Bridge&) = delete;
  Bridge& operator=(const Bridge&) = delete;
  Bridge(Bridge&&) = delete;
  Bridge& operator=(Bridge&&) = delete;
  ~Bridge() = default;

  void settingsChanged(std::span<const dwe_ui_key> keys);
  // Reads the settings that changed since the last call and publishes them.
  void publishSettings();
  void fireEvent(const dwe_ui_key& event, std::span<const dwe_ui_field> fields);
  // Loads pictures that the frames before left waiting.
  void loadWaiting() { pictures_.startFrame(); }
  // Does what the scripts asked for; how many there were.
  std::size_t serve();

private:
  struct Emptied {
    dwe_ui_key key;
    std::optional<std::uint32_t> screen;
  };

  // True when the key is a start page's, which is published here.
  bool keepStartPage(const dwe_ui_key& key);
  [[nodiscard]] Json read(const Entry& entry, const dwe_ui_key& key) const;
  void serve(const OrionCommand& command);
  void send(const OrionCommand& command, const Entry& entry, const Json& args, bool report);
  void ask(const OrionCommand& command, const Entry& entry, const Json& args);
  void act(const OrionCommand& command, const Entry& entry, const Json& args);
  void serveHost(const OrionCommand& command, std::string_view name, const Json& args);
  [[nodiscard]] Json texts(const Json& args) const;
  [[nodiscard]] Json text(const Json& args) const;
  [[nodiscard]] Json languages() const;
  [[nodiscard]] Json prompt(const Json& args) const;
  [[nodiscard]] std::size_t texelsOf(const std::string& reference) const;
  [[nodiscard]] Json image(const std::string& reference);

  const dwe_ui_host* host_;
  const Contract* contract_;
  Runtime* runtime_;
  Screens* screens_;
  std::map<std::uint64_t, dwe_ui_key> changed_;
  // The start pages the game emptied while their screen is open.
  std::map<std::uint64_t, Emptied> emptied_;
  // The values of the settings with a place, by entry and place.
  std::map<std::uint16_t, std::map<std::string, Json>> placed_;
  std::vector<dwe_ui_field> rows_;
  PictureQueue pictures_;
};

} // namespace dw_ui_modern
