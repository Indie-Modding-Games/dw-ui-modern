#include "Answers.hpp"

#include <DweUiBackend.hpp>

#include <array>
#include <charconv>
#include <unordered_map>

namespace dw_ui_modern {
namespace {

using dwe::ui_backend::textOf;
using Places = std::array<std::uint16_t, 3>;

std::optional<double> numberOf(const dwe_ui_value& value) {
  switch (value.kind) {
  case DWE_UI_V_F64:
    return value.v.d;
  case DWE_UI_V_INT:
    return value.v.i;
  case DWE_UI_V_BOOL:
    return value.v.u;
  case DWE_UI_V_STR: {
    const std::string_view text = textOf(value);
    double number = 0.0;
    const auto [end, error] = std::from_chars(text.data(), text.data() + text.size(), number);
    return error == std::errc{} ? std::optional{number} : std::nullopt;
  }
  default:
    return std::nullopt;
  }
}

Json textJson(const dwe_ui_value& value) {
  if (value.kind == DWE_UI_V_STR) {
    return Json{textOf(value)};
  }
  if (value.kind == DWE_UI_V_BOOL) {
    return Json{value.v.u != 0 ? "true" : "false"};
  }
  const std::optional<double> number = numberOf(value);
  return number ? Json{Json{*number}.dump()} : Json{};
}

Json emptyOf(std::uint8_t kind) {
  switch (kind) {
  case DWE_UI_V_BOOL:
    return Json{false};
  case DWE_UI_V_INT:
  case DWE_UI_V_FIXED:
  case DWE_UI_V_F64:
    return Json{0.0};
  default:
    return Json{""};
  }
}

// The rows by their field and places.
class Rows {
public:
  Rows(const Contract& contract, std::span<const dwe_ui_field> rows) : contract_{&contract} {
    for (const dwe_ui_field& row : rows) {
      rows_.emplace(dwe::ui_backend::keyBits(row.key), &row.value);
    }
  }

  [[nodiscard]] const dwe_ui_value* find(std::uint16_t field, const Places& at) const {
    const auto found =
        rows_.find(dwe::ui_backend::keyBits({.entry = field, .index = {at[0], at[1], at[2]}}));
    return found == rows_.end() ? nullptr : found->second;
  }

  [[nodiscard]] Json record(std::uint16_t first, std::uint16_t count, const Places& at,
                            std::size_t depth) const {
    Json made = Json::object();
    std::uint16_t place = first;
    for (const dwe_ui_result_field& field : contract_->fields(first, count)) {
      made.set(field.name, one(field, ++place, at, depth));
    }
    return made;
  }

  // The items of a list whose count row is the one given.
  template <class Item>
  [[nodiscard]] static Json list(const dwe_ui_value* count, const Places& at, std::size_t depth,
                                 Item item) {
    Json::List items;
    const std::uint32_t many =
        count != nullptr && count->kind == DWE_UI_V_TABLE && depth < at.size() ? count->v.u : 0U;
    items.reserve(many);
    for (std::uint32_t index = 0; index < many; ++index) {
      Places inner = at;
      inner[depth] = static_cast<std::uint16_t>(index);
      items.push_back(item(inner));
    }
    return Json{std::move(items)};
  }

private:
  [[nodiscard]] Json one(const dwe_ui_result_field& field, std::uint16_t place, const Places& at,
                         std::size_t depth) const {
    const dwe_ui_value* row = find(place, at);
    const bool optional = (field.flags & DWE_UI_RESULT_OPTIONAL) != 0;
    if ((field.flags & DWE_UI_RESULT_LIST) != 0) {
      return list(row, at, depth, [&](const Places& inner) {
        if (field.field_count > 0) {
          return record(field.first_field, field.field_count, inner, depth + 1);
        }
        const dwe_ui_value* value = find(place, inner);
        return value == nullptr ? emptyOf(field.value_kind)
                                : jsonOf(field.value_kind, *value, true);
      });
    }
    if (field.field_count > 0) {
      if (!optional) {
        return record(field.first_field, field.field_count, at, depth);
      }
      Json::List found;
      if (row != nullptr) {
        found.push_back(record(field.first_field, field.field_count, at, depth));
      }
      return Json{std::move(found)};
    }
    if (row == nullptr) {
      return optional ? Json{} : emptyOf(field.value_kind);
    }
    return jsonOf(field.value_kind, *row, !optional);
  }

  const Contract* contract_;
  std::unordered_map<std::uint64_t, const dwe_ui_value*> rows_;
};

} // namespace

Json jsonOf(std::uint8_t kind, const dwe_ui_value& value, bool needed) {
  Json made;
  if (value.kind == DWE_UI_V_NONE) {
    return needed ? emptyOf(kind) : made;
  }
  switch (kind) {
  case DWE_UI_V_BOOL:
    if (value.kind == DWE_UI_V_BOOL) {
      made = Json{value.v.u != 0};
    }
    break;
  case DWE_UI_V_INT:
  case DWE_UI_V_FIXED:
  case DWE_UI_V_F64:
    if (const std::optional<double> number = numberOf(value)) {
      made = Json{*number};
    }
    break;
  default:
    made = textJson(value);
  }
  return needed && made.isNull() ? emptyOf(kind) : made;
}

dwe_ui_value valueOf(const Json* json) {
  if (json != nullptr) {
    if (const bool* flag = json->boolean()) {
      return dwe::ui_backend::boolValue(*flag);
    }
    if (const double* number = json->number()) {
      return dwe::ui_backend::numberValue(*number);
    }
    if (const std::string* text = json->string()) {
      return dwe::ui_backend::textValue(*text);
    }
  }
  return dwe::ui_backend::noValue();
}

Json answerOf(const Contract& contract, const Entry& query, std::span<const dwe_ui_field> rows) {
  const Rows found{contract, rows};
  Json::List answers;
  const dwe_ui_value* whole = found.find(0, {});
  if (whole == nullptr) {
    return Json{std::move(answers)};
  }
  const dwe_ui_result* result = query.result;
  if (result == nullptr) {
    answers.push_back(jsonOf(query.desc->value_kind, *whole, true));
  } else if ((result->flags & DWE_UI_RESULT_LIST) != 0) {
    answers.push_back(Rows::list(whole, {}, 0, [&](const Places& at) {
      return found.record(result->first_field, result->field_count, at, 1);
    }));
  } else {
    answers.push_back(found.record(result->first_field, result->field_count, {}, 0));
  }
  return Json{std::move(answers)};
}

Json recordOf(const Contract& contract, const Entry& event, std::span<const dwe_ui_field> fields) {
  return event.result == nullptr ? Json::object()
                                 : Rows{contract, fields}.record(event.result->first_field,
                                                                 event.result->field_count, {}, 0);
}

} // namespace dw_ui_modern
