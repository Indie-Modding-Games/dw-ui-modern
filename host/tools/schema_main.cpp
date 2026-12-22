#include <dwe_ui_contract.h>

#include <cstdio>
#include <fstream>

#include "Schema.hpp"

// Writes the contract as the host schema the types of the screens are generated from.
int main(int argc, char** argv) {
  if (argc != 2) {
    std::fputs("usage: dw_ui_modern_schema <file>\n", stderr);
    return 2;
  }
  std::ofstream out{argv[1], std::ios::binary};
  out << dw_ui_modern::hostSchema(dw_ui_modern::Contract{dwe_ui_contract_table}) << '\n';
  return out ? 0 : 1;
}
