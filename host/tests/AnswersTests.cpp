#include <DweUiBackend.hpp>
#include <doctest/doctest.h>
#include <dwe_ui_contract.h>

#include <algorithm>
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

// The place of a field of a query's records, from 1.
std::uint16_t placeOf(const Contract& contract, const Entry& query, std::string_view field) {
  const std::uint16_t first = query.result->first_field;
  const auto fields = contract.fields(first, query.result->field_count);
  const auto found = std::ranges::find(fields, field, &dwe_ui_result_field::name);
  REQUIRE(found != fields.end());
  return static_cast<std::uint16_t>(first + (found - fields.begin()) + 1);
}

TEST_CASE("a list of texts in an answer keeps its first one") {
  const Contract contract{dwe_ui_contract_table};
  const Entry* query = contract.find(DWE_UI_K_QUERY, "options.list");
  REQUIRE(query != nullptr);
  const std::uint16_t values = placeOf(contract, *query, "values");
  const std::vector<dwe_ui_field> rows{
      {.key = {.entry = 0, .index = {0, 0, 0}}, .value = tableOf(1)},
      {.key = {.entry = values, .index = {0, 0, 0}}, .value = tableOf(2)},
      {.key = {.entry = values, .index = {0, 0, 0}}, .value = textValue("classic")},
      {.key = {.entry = values, .index = {0, 1, 0}}, .value = textValue("retail")}};

  const std::string answer = answerOf(contract, *query, rows).dump();
  CHECK_MESSAGE(answer.contains(R"("values":["classic","retail"])"), answer);
}

} // namespace
} // namespace dw_ui_modern
