#include "Json.hpp"

#include <algorithm>
#include <array>
#include <charconv>
#include <cmath>
#include <cstdint>

namespace dw_ui_modern {
namespace {

constexpr int MaxDepth = 64;

void writeText(std::string_view text, std::string& out) {
  constexpr std::string_view Hex = "0123456789abcdef";
  out += '"';
  for (const char letter : text) {
    const auto code = static_cast<unsigned char>(letter);
    if (letter == '"' || letter == '\\') {
      out += '\\';
      out += letter;
    } else if (code < 0x20U) {
      out += "\\u00";
      out += Hex[code >> 4U];
      out += Hex[code & 15U];
    } else {
      out += letter;
    }
  }
  out += '"';
}

void writeNumber(double value, std::string& out) {
  if (!std::isfinite(value)) {
    out += "null";
    return;
  }
  std::array<char, 32> buffer{};
  const auto end = std::to_chars(buffer.data(), buffer.data() + buffer.size(), value).ptr;
  out.append(buffer.data(), end);
}

void writeCodePoint(std::uint32_t code, std::string& out) {
  if (code < 0x80U) {
    out += static_cast<char>(code);
  } else if (code < 0x800U) {
    out += static_cast<char>(0xC0U | (code >> 6U));
    out += static_cast<char>(0x80U | (code & 0x3FU));
  } else if (code < 0x10000U) {
    out += static_cast<char>(0xE0U | (code >> 12U));
    out += static_cast<char>(0x80U | ((code >> 6U) & 0x3FU));
    out += static_cast<char>(0x80U | (code & 0x3FU));
  } else {
    out += static_cast<char>(0xF0U | (code >> 18U));
    out += static_cast<char>(0x80U | ((code >> 12U) & 0x3FU));
    out += static_cast<char>(0x80U | ((code >> 6U) & 0x3FU));
    out += static_cast<char>(0x80U | (code & 0x3FU));
  }
}

class Reader {
public:
  explicit Reader(std::string_view text) : text_{text} {}

  std::optional<Json> document() {
    std::optional<Json> value = read(0);
    space();
    return at_ == text_.size() ? std::move(value) : std::nullopt;
  }

private:
  void space() {
    while (at_ < text_.size() && std::string_view{" \t\r\n"}.contains(text_[at_])) {
      ++at_;
    }
  }

  bool take(char wanted) {
    space();
    if (at_ >= text_.size() || text_[at_] != wanted) {
      return false;
    }
    ++at_;
    return true;
  }

  bool word(std::string_view wanted) {
    if (!text_.substr(at_).starts_with(wanted)) {
      return false;
    }
    at_ += wanted.size();
    return true;
  }

  std::optional<Json> read(int depth) {
    space();
    if (at_ >= text_.size() || depth > MaxDepth) {
      return std::nullopt;
    }
    switch (text_[at_]) {
    case '{':
      return object(depth);
    case '[':
      return list(depth);
    case '"':
      return string().transform([](std::string text) { return Json{std::move(text)}; });
    case 't':
      return word("true") ? std::optional{Json{true}} : std::nullopt;
    case 'f':
      return word("false") ? std::optional{Json{false}} : std::nullopt;
    case 'n':
      return word("null") ? std::optional{Json{}} : std::nullopt;
    default:
      return number();
    }
  }

  std::optional<Json> number() {
    double value = 0.0;
    const char* first = text_.data() + at_;
    const auto [end, error] = std::from_chars(first, text_.data() + text_.size(), value);
    if (error != std::errc{}) {
      return std::nullopt;
    }
    at_ += static_cast<std::size_t>(end - first);
    return Json{value};
  }

  std::optional<std::uint32_t> hex4() {
    std::uint32_t code = 0;
    if (at_ + 4 > text_.size()) {
      return std::nullopt;
    }
    const char* first = text_.data() + at_;
    if (std::from_chars(first, first + 4, code, 16).ptr != first + 4) {
      return std::nullopt;
    }
    at_ += 4;
    return code;
  }

  bool escape(std::string& out) {
    if (at_ >= text_.size()) {
      return false;
    }
    constexpr std::string_view Names = "\"\\/bfnrt";
    constexpr std::string_view Values = "\"\\/\b\f\n\r\t";
    const char name = text_[at_++];
    if (name != 'u') {
      const std::size_t place = Names.find(name);
      if (place == std::string_view::npos) {
        return false;
      }
      out += Values[place];
      return true;
    }
    std::optional<std::uint32_t> code = hex4();
    if (code && *code >= 0xD800U && *code < 0xDC00U && word("\\u")) {
      const std::optional<std::uint32_t> low = hex4();
      code = low ? std::optional{0x10000U + ((*code - 0xD800U) << 10U) + (*low - 0xDC00U)} : low;
    }
    if (code) {
      writeCodePoint(*code, out);
    }
    return code.has_value();
  }

  std::optional<std::string> string() {
    std::string out;
    if (!take('"')) {
      return std::nullopt;
    }
    while (at_ < text_.size()) {
      const char letter = text_[at_++];
      if (letter == '"') {
        return out;
      }
      if (letter != '\\') {
        out += letter;
      } else if (!escape(out)) {
        return std::nullopt;
      }
    }
    return std::nullopt;
  }

  std::optional<Json> list(int depth) {
    Json::List items;
    take('[');
    if (take(']')) {
      return Json{std::move(items)};
    }
    do {
      std::optional<Json> item = read(depth + 1);
      if (!item) {
        return std::nullopt;
      }
      items.push_back(std::move(*item));
    } while (take(','));
    return take(']') ? std::optional{Json{std::move(items)}} : std::nullopt;
  }

  std::optional<Json> object(int depth) {
    Json made = Json::object();
    take('{');
    if (take('}')) {
      return made;
    }
    do {
      const std::optional<std::string> name = string();
      if (!name || !take(':')) {
        return std::nullopt;
      }
      std::optional<Json> value = read(depth + 1);
      if (!value) {
        return std::nullopt;
      }
      made.set(*name, std::move(*value));
    } while (take(','));
    return take('}') ? std::optional{std::move(made)} : std::nullopt;
  }

  std::string_view text_;
  std::size_t at_ = 0;
};

} // namespace

std::optional<Json> Json::parse(std::string_view text) {
  return Reader{text}.document();
}

Json& Json::set(std::string_view name, Json value) {
  Object& object = std::get<Object>(value_);
  object.names.emplace_back(name);
  object.values.push_back(std::move(value));
  return *this;
}

void Json::push(Json value) {
  std::get<List>(value_).push_back(std::move(value));
}

const Json* Json::find(std::string_view name) const {
  const Object* object = members();
  if (object == nullptr) {
    return nullptr;
  }
  const auto found = std::ranges::find(object->names, name);
  return found == object->names.end()
             ? nullptr
             : &object->values[static_cast<std::size_t>(found - object->names.begin())];
}

std::string_view Json::text(std::string_view name) const {
  const Json* member = find(name);
  const std::string* text = member == nullptr ? nullptr : member->string();
  return text == nullptr ? std::string_view{} : std::string_view{*text};
}

void Json::dumpTo(std::string& out) const {
  if (const bool* flag = boolean()) {
    out += *flag ? "true" : "false";
  } else if (const double* value = number()) {
    writeNumber(*value, out);
  } else if (const std::string* text = string()) {
    writeText(*text, out);
  } else if (const List* items = list()) {
    out += '[';
    for (std::size_t at = 0; at < items->size(); ++at) {
      out += at == 0 ? "" : ",";
      (*items)[at].dumpTo(out);
    }
    out += ']';
  } else if (const Object* object = members()) {
    out += '{';
    for (std::size_t at = 0; at < object->names.size(); ++at) {
      out += at == 0 ? "" : ",";
      writeText(object->names[at], out);
      out += ':';
      object->values[at].dumpTo(out);
    }
    out += '}';
  } else {
    out += "null";
  }
}

std::string Json::dump() const {
  std::string out;
  dumpTo(out);
  return out;
}

} // namespace dw_ui_modern
