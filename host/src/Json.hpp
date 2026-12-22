#pragma once

#include <cstddef>
#include <optional>
#include <string>
#include <string_view>
#include <utility>
#include <variant>
#include <vector>

namespace dw_ui_modern {

class Json {
public:
  using List = std::vector<Json>;
  // Members in the order they were added.
  struct Object {
    std::vector<std::string> names;
    std::vector<Json> values;
  };

  Json() = default;
  explicit Json(bool value) : value_{value} {}
  explicit Json(double value) : value_{value} {}
  explicit Json(std::string value) : value_{std::move(value)} {}
  explicit Json(std::string_view value) : value_{std::string{value}} {}
  explicit Json(const char* value) : value_{std::string{value}} {}
  explicit Json(List value) : value_{std::move(value)} {}

  [[nodiscard]] static Json object() { return Json{Object{}}; }
  [[nodiscard]] static std::optional<Json> parse(std::string_view text);

  Json& set(std::string_view name, Json value);
  void push(Json value);

  [[nodiscard]] bool isNull() const { return std::holds_alternative<std::monostate>(value_); }
  [[nodiscard]] const bool* boolean() const { return std::get_if<bool>(&value_); }
  [[nodiscard]] const double* number() const { return std::get_if<double>(&value_); }
  [[nodiscard]] const std::string* string() const { return std::get_if<std::string>(&value_); }
  [[nodiscard]] const List* list() const { return std::get_if<List>(&value_); }
  [[nodiscard]] const Object* members() const { return std::get_if<Object>(&value_); }
  [[nodiscard]] const Json* find(std::string_view name) const;
  // The text of a member, empty when it is missing or no text.
  [[nodiscard]] std::string_view text(std::string_view name) const;

  [[nodiscard]] std::string dump() const;
  void dumpTo(std::string& out) const;

private:
  explicit Json(Object value) : value_{std::move(value)} {}

  std::variant<std::monostate, bool, double, std::string, List, Object> value_;
};

} // namespace dw_ui_modern
