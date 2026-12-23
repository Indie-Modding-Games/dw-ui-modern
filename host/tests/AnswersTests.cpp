#include <DweUiBackend.hpp>
#include <doctest/doctest.h>
#include <dwe_ui_contract.h>

#include <algorithm>
#include <array>
#include <string>
#include <string_view>
#include <vector>

#include "Answers.hpp"

namespace dw_ui_modern {
namespace {

using dwe::ui_backend::textValue;

dwe_ui_value tableOf(std::uint32_t count) {
  return {.kind = DWE_UI_V_TABLE, .flags = 0, .aux = 0, .v = {.u = count}};
}

// The place of a field, by its path from a query's answer ("lines.parts"), from 1.
std::uint16_t placeOf(const Contract& contract, const Entry& query, std::string_view path) {
  std::uint16_t first = query.result->first_field;
  std::uint16_t count = query.result->field_count;
  while (true) {
    const std::string_view name = path.substr(0, path.find('.'));
    const auto fields = contract.fields(first, count);
    const auto found = std::ranges::find(fields, name, &dwe_ui_result_field::name);
    REQUIRE(found != fields.end());
    if (name.size() == path.size()) {
      return static_cast<std::uint16_t>(first + (found - fields.begin()) + 1);
    }
    first = found->first_field;
    count = found->field_count;
    path.remove_prefix(name.size() + 1);
  }
}

const Entry& queryOf(const Contract& contract, std::string_view name) {
  const Entry* query = contract.find(DWE_UI_K_QUERY, name);
  REQUIRE(query != nullptr);
  return *query;
}

dwe_ui_field row(std::uint16_t entry, std::array<std::uint16_t, 2> at, dwe_ui_value value) {
  return {.key = {.entry = entry, .index = {at[0], at[1], 0}}, .value = value};
}

// Rows as the host sends them: a list and its first item share their key.
TEST_CASE("a list of texts in an answer keeps its first one") {
  const Contract contract{dwe_ui_contract_table};
  const Entry& query = queryOf(contract, "options.list");
  const std::uint16_t values = placeOf(contract, query, "values");
  const std::vector<dwe_ui_field> rows{row(0, {0, 0}, tableOf(1)), row(values, {0, 0}, tableOf(2)),
                                       row(values, {0, 0}, textValue("classic")),
                                       row(values, {0, 1}, textValue("retail"))};

  const std::string answer = answerOf(contract, query, rows).dump();
  CHECK_MESSAGE(answer.contains(R"("values":["classic","retail"])"), answer);
}

TEST_CASE("the lists inside a list keep their first text, and an empty one stays empty") {
  const Contract contract{dwe_ui_contract_table};
  const Entry& query = queryOf(contract, "battle.result");
  const std::uint16_t lines = placeOf(contract, query, "lines");
  const std::uint16_t parts = placeOf(contract, query, "lines.parts");
  const std::vector<dwe_ui_field> rows{
      row(0, {0, 0}, tableOf(1)),
      row(lines, {0, 0}, tableOf(3)),
      row(lines, {0, 0}, tableOf(1)),
      row(parts, {0, 0}, tableOf(2)),
      row(parts, {0, 0}, textValue("a")),
      row(parts, {0, 1}, textValue("b")),
      row(lines, {1, 0}, tableOf(1)),
      row(parts, {1, 0}, tableOf(0)),
      row(lines, {2, 0}, tableOf(1)),
      row(parts, {2, 0}, tableOf(1)),
      row(parts, {2, 0}, textValue("c"))};

  const Json answer = answerOf(contract, query, rows);
  const Json* found = answer.list()->front().find("lines");
  REQUIRE(found != nullptr);
  REQUIRE(found->list()->size() == 3);
  std::vector<std::string> said;
  for (const Json& line : *found->list()) {
    said.push_back(line.find("parts")->dump());
  }
  CHECK(said == std::vector<std::string>{R"(["a","b"])", "[]", R"(["c"])"});
}

} // namespace
} // namespace dw_ui_modern
