#pragma once

#include <dwe_ui_backend.h>

#include <optional>
#include <set>
#include <span>
#include <string>
#include <string_view>
#include <vector>

#include "Contract.hpp"
#include "Runtime.hpp"

namespace dw_ui_modern {

// The screens the game has open, in order, and which of them the UI has.
class Screens {
public:
  Screens(const dwe_ui_host& host, const Contract& contract, Runtime& runtime);

  void open(std::uint32_t screen, bool modal, std::span<const dwe_ui_field> arguments);
  void close(std::uint32_t screen);
  [[nodiscard]] bool isOpen(std::uint32_t screen) const;
  [[nodiscard]] bool anyOpen(bool (*is)(std::string_view screen)) const;
  [[nodiscard]] std::optional<std::uint32_t> topModal() const;
  // The screens the UI says it has, once it starts.
  void setKnown(std::set<std::string, std::less<>> names);
  [[nodiscard]] bool isKnown(std::uint32_t screen) const;

private:
  struct Open {
    std::uint32_t screen;
    bool modal;
  };

  void publish(std::uint32_t screen, bool open, bool modal,
               std::span<const dwe_ui_field> arguments);
  void publishTop();
  void warnUnknown(std::uint32_t screen);

  const dwe_ui_host* host_;
  const Contract* contract_;
  Runtime* runtime_;
  std::vector<Open> open_;
  std::optional<std::set<std::string, std::less<>>> known_;
  std::set<std::uint32_t> warned_;
};

} // namespace dw_ui_modern
