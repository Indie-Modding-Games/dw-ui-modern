#include "Contract.hpp"

#include <algorithm>
#include <charconv>

namespace dw_ui_modern {
namespace {

std::optional<std::uint16_t> wholeNumber(std::string_view text) {
  std::uint16_t value = 0;
  const auto [end, error] = std::from_chars(text.data(), text.data() + text.size(), value);
  return error == std::errc{} && end == text.data() + text.size() ? std::optional{value}
                                                                  : std::nullopt;
}

} // namespace

Contract::Contract(const dwe_ui_contract& table) : table_{&table} {
  for (const dwe_ui_entry_desc& desc : std::span{table.entries, table.entry_count}) {
    const auto first =
        names_.emplace(std::pair{desc.kind, std::string_view{desc.name}}, desc.entry);
    entries_.emplace(desc.entry, Entry{.desc = &desc, .first = first.first->second});
  }
  for (const dwe_ui_entry_sets& sets : std::span{table.entry_sets, table.entry_sets_count}) {
    entries_.at(sets.entry).sets = &sets;
  }
  for (const dwe_ui_result& result : std::span{table.results, table.result_count}) {
    entries_.at(result.entry).result = &result;
  }
}

const Entry* Contract::entry(std::uint16_t id) const {
  const auto found = entries_.find(id);
  return found == entries_.end() ? nullptr : &found->second;
}

const Entry* Contract::find(std::uint8_t kind, std::string_view name) const {
  const auto found = names_.find(std::pair{kind, name});
  return found == names_.end() ? nullptr : entry(found->second);
}

std::vector<const Entry*> Contract::named(std::uint8_t kind) const {
  std::vector<const Entry*> found;
  for (const auto& [id, entry] : entries_) {
    if (entry.desc->kind == kind && entry.first == id) {
      found.push_back(&entry);
    }
  }
  return found;
}

std::vector<const Entry*> Contract::arguments(std::uint32_t screen) const {
  std::vector<const Entry*> found;
  for (const auto& [id, entry] : entries_) {
    if (entry.desc->kind == DWE_UI_K_ARGUMENT && entry.desc->screen == screen) {
      found.push_back(&entry);
    }
  }
  return found;
}

std::span<const dwe_ui_result_field> Contract::fields(std::uint16_t first,
                                                      std::uint16_t count) const {
  return std::span{table_->result_fields, table_->result_field_count}.subspan(first, count);
}

std::string Contract::place(const Entry& entry, const dwe_ui_key& key) const {
  std::string text;
  for (std::uint32_t at = 0; at < entry.desc->index_count; ++at) {
    text += at == 0 ? "" : ".";
    const std::uint8_t set = entry.sets == nullptr ? std::uint8_t{0} : entry.sets->sets[at];
    if (set == 0) {
      text += std::to_string(key.index[at]);
    } else if (const dwe_ui_id_set& ids = table_->id_sets[set - 1]; key.index[at] < ids.count) {
      text += ids.values[key.index[at]];
    }
  }
  return text;
}

std::optional<dwe_ui_key> Contract::key(const Entry& entry, const Json* places) const {
  dwe_ui_key made{.entry = entry.desc->entry, .index = {0, 0, 0}};
  const Json::List* given = places == nullptr ? nullptr : places->list();
  for (std::uint32_t at = 0; at < entry.desc->index_count; ++at) {
    const std::string* text =
        given == nullptr || at >= given->size() ? nullptr : (*given)[at].string();
    if (text == nullptr) {
      return std::nullopt;
    }
    const std::uint8_t set = entry.sets == nullptr ? std::uint8_t{0} : entry.sets->sets[at];
    std::optional<std::uint16_t> index;
    if (set == 0) {
      index = wholeNumber(*text);
    } else {
      const dwe_ui_id_set& ids = table_->id_sets[set - 1];
      const std::span values{ids.values, ids.count};
      const auto found = std::ranges::find(values, std::string_view{*text},
                                           [](const char* id) { return std::string_view{id}; });
      index = found == values.end()
                  ? std::nullopt
                  : std::optional{static_cast<std::uint16_t>(found - values.begin())};
    }
    if (!index) {
      return std::nullopt;
    }
    made.index[at] = *index;
  }
  return made;
}

std::string_view Contract::screen(std::uint32_t index) const {
  return index < table_->screen_count ? std::string_view{table_->screens[index]}
                                      : std::string_view{};
}

std::optional<std::uint32_t> Contract::screen(std::string_view name) const {
  const std::span screens{table_->screens, table_->screen_count};
  const auto found =
      std::ranges::find(screens, name, [](const char* screen) { return std::string_view{screen}; });
  return found == screens.end()
             ? std::nullopt
             : std::optional{static_cast<std::uint32_t>(found - screens.begin())};
}

} // namespace dw_ui_modern
