#pragma once

#include <dwe_ui_backend.h>

#include <cstdint>
#include <map>
#include <optional>
#include <span>
#include <string>
#include <string_view>
#include <vector>

#include "Json.hpp"

namespace dw_ui_modern {

// An entry of the contract with what its table keeps apart.
struct Entry {
  const dwe_ui_entry_desc* desc = nullptr;
  const dwe_ui_entry_sets* sets = nullptr;
  const dwe_ui_result* result = nullptr;
  // The entry that stands for every one of the same name (dwe_ui_frame_api).
  std::uint16_t first = 0;

  [[nodiscard]] std::string_view name() const { return desc->name; }
  [[nodiscard]] bool indexed() const { return desc->index_count > 0; }
};

// The contract's names on one side, its keys on the other.
class Contract {
public:
  explicit Contract(const dwe_ui_contract& table);

  [[nodiscard]] const dwe_ui_contract& table() const { return *table_; }
  [[nodiscard]] const Entry* entry(std::uint16_t id) const;
  [[nodiscard]] const Entry* find(std::uint8_t kind, std::string_view name) const;
  // Every name of a kind once.
  [[nodiscard]] std::vector<const Entry*> named(std::uint8_t kind) const;
  // The arguments of a screen.
  [[nodiscard]] std::vector<const Entry*> arguments(std::uint32_t screen) const;
  [[nodiscard]] std::span<const dwe_ui_result_field> fields(std::uint16_t first,
                                                            std::uint16_t count) const;

  // The placeholders of a key as text ("3", "fire"), joined with a dot.
  [[nodiscard]] std::string place(const Entry& entry, const dwe_ui_key& key) const;
  // The key of an entry with its placeholders as a list of texts; none when one is unknown.
  [[nodiscard]] std::optional<dwe_ui_key> key(const Entry& entry, const Json* places) const;

  [[nodiscard]] std::string_view screen(std::uint32_t index) const;
  [[nodiscard]] std::optional<std::uint32_t> screen(std::string_view name) const;

private:
  const dwe_ui_contract* table_;
  std::map<std::uint16_t, Entry> entries_;
  std::map<std::pair<std::uint8_t, std::string_view>, std::uint16_t> names_;
};

} // namespace dw_ui_modern
