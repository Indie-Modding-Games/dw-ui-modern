#include <doctest/doctest.h>
#include <dwe_ui_contract.h>

#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>

#include "Schema.hpp"

TEST_CASE("the types of the screens come from the contract the game has now") {
  std::ifstream in{std::filesystem::path{DW_UI_MODERN_SCHEMA}, std::ios::binary};
  REQUIRE(in.good());
  const std::string kept{std::istreambuf_iterator{in}, {}};
  const std::string made =
      dw_ui_modern::hostSchema(dw_ui_modern::Contract{dwe_ui_contract_table}) + "\n";
  CHECK_MESSAGE(kept == made, "write app/host.schema.json again with dw_ui_modern_schema");
}
