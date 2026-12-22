#pragma once

#include <dwe_ui_backend.h>

#include <span>

#include "Contract.hpp"

namespace dw_ui_modern {

// A value of the host as the JSON its kind has in the schema: null, or the kind's empty value when
// `needed`, for one that does not fit.
[[nodiscard]] Json jsonOf(std::uint8_t kind, const dwe_ui_value& value, bool needed = false);

// A JSON value for the host; the text is borrowed from it.
[[nodiscard]] dwe_ui_value valueOf(const Json* json);

// The rows of a query (dwe_ui_host_contract) as the list of at most one answer the schema has.
[[nodiscard]] Json answerOf(const Contract& contract, const Entry& query,
                            std::span<const dwe_ui_field> rows);

// An event's fields as its record.
[[nodiscard]] Json recordOf(const Contract& contract, const Entry& event,
                            std::span<const dwe_ui_field> fields);

} // namespace dw_ui_modern
