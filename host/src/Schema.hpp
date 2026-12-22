#pragma once

#include <string>
#include <string_view>

#include "Contract.hpp"

namespace dw_ui_modern {

// The prefixes of the host schema's modules, one per kind of the contract, and the host's own.
namespace module {
inline constexpr std::string_view Setting = "setting";
inline constexpr std::string_view Event = "event";
inline constexpr std::string_view Command = "command";
inline constexpr std::string_view Report = "report";
inline constexpr std::string_view Query = "query";
inline constexpr std::string_view Action = "action";
inline constexpr std::string_view Screen = "screen";
inline constexpr std::string_view Host = "host";
} // namespace module

// The contract as Orion's host schema: what the runtime checks and what the types of the screens
// are generated from.
[[nodiscard]] std::string hostSchema(const Contract& contract);

} // namespace dw_ui_modern
