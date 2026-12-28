#include "Screens.hpp"

#include <algorithm>
#include <format>
#include <ranges>

#include "Answers.hpp"
#include "Schema.hpp"

namespace dw_ui_modern {

Screens::Screens(const dwe_ui_host& host, const Contract& contract, Runtime& runtime)
    : host_{&host}, contract_{&contract}, runtime_{&runtime} {
  for (std::uint32_t screen = 0; screen < contract.table().screen_count; ++screen) {
    publish(screen, false, false, {});
  }
  publishTop();
}

void Screens::publish(std::uint32_t screen, bool open, bool modal,
                      std::span<const dwe_ui_field> arguments) {
  Json args = Json::object();
  for (const Entry* argument : contract_->arguments(screen)) {
    const auto given = std::ranges::find(arguments, argument->desc->entry,
                                         [](const dwe_ui_field& field) { return field.key.entry; });
    args.set(argument->name(),
             given == arguments.end() ? Json{} : jsonOf(argument->desc->value_kind, given->value));
  }
  Json state = Json::object();
  state.set("open", Json{open}).set("modal", Json{modal}).set("args", std::move(args));
  runtime_->setState(std::format("{}.{}", module::Screen, contract_->screen(screen)), state);
}

void Screens::publishTop() {
  const std::optional<std::uint32_t> top = topModal();
  runtime_->setState(std::format("{}.top", module::Host),
                     Json{top ? contract_->screen(*top) : std::string_view{}});
}

void Screens::open(std::uint32_t screen, bool modal, std::span<const dwe_ui_field> arguments) {
  if (contract_->screen(screen).empty()) {
    return;
  }
  std::erase_if(open_, [screen](const Open& open) { return open.screen == screen; });
  open_.push_back({.screen = screen, .modal = modal});
  publish(screen, true, modal, arguments);
  publishTop();
  warnUnknown(screen);
}

void Screens::close(std::uint32_t screen) {
  if (std::erase_if(open_, [screen](const Open& open) { return open.screen == screen; }) > 0) {
    publish(screen, false, false, {});
    publishTop();
  }
}

bool Screens::isOpen(std::uint32_t screen) const {
  return std::ranges::contains(open_, screen, &Open::screen);
}

bool Screens::anyOpen(bool (*is)(std::string_view screen)) const {
  return std::ranges::any_of(
      open_, [this, is](const Open& open) { return is(contract_->screen(open.screen)); });
}

std::optional<std::uint32_t> Screens::topModal() const {
  const auto newestFirst = open_ | std::views::reverse;
  const auto found = std::ranges::find_if(newestFirst, &Open::modal);
  return found == newestFirst.end() ? std::nullopt : std::optional{found->screen};
}

void Screens::setKnown(std::set<std::string, std::less<>> names) {
  known_ = std::move(names);
  for (const Open& open : open_) {
    warnUnknown(open.screen);
  }
}

bool Screens::isKnown(std::uint32_t screen) const {
  return !known_ || known_->contains(contract_->screen(screen));
}

void Screens::warnUnknown(std::uint32_t screen) {
  if (!isKnown(screen) && warned_.insert(screen).second) {
    log(*host_, DWE_UI_LOG_WARNING,
        std::format("this UI has no screen {}, so it shows nothing", contract_->screen(screen)));
  }
}

} // namespace dw_ui_modern
