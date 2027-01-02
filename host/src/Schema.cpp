#include "Schema.hpp"

#include <algorithm>
#include <array>
#include <initializer_list>
#include <string_view>
#include <utility>

namespace dw_ui_modern {
namespace {

using Members = std::initializer_list<std::pair<std::string_view, Json>>;

Json objectOf(Members members) {
  Json made = Json::object();
  for (const auto& [name, value] : members) {
    made.set(name, value);
  }
  return made;
}

Json listOf(Json item) {
  Json::List items;
  items.push_back(std::move(item));
  return Json{std::move(items)};
}

std::string typeName(std::uint8_t kind) {
  switch (kind) {
  case DWE_UI_V_BOOL:
    return "boolean";
  case DWE_UI_V_INT:
  case DWE_UI_V_FIXED:
  case DWE_UI_V_F64:
    return "number";
  default:
    return "string";
  }
}

// Commands whose value the contract calls text or anything, and the game only takes as a number.
constexpr std::array<std::string_view, 3> NumberCommands{"choose_slot", "choose_bait",
                                                         "choose_destination"};

std::string sentType(const Entry& entry) {
  return std::ranges::contains(NumberCommands, entry.name()) ? "number"
                                                             : typeName(entry.desc->value_kind);
}

Json fieldsType(const Contract& contract, std::uint16_t first, std::uint16_t count);

// Orion has no nullable record, so one that may be missing is a list of at most one.
Json fieldType(const Contract& contract, const dwe_ui_result_field& field) {
  const bool list = (field.flags & DWE_UI_RESULT_LIST) != 0;
  const bool optional = (field.flags & DWE_UI_RESULT_OPTIONAL) != 0;
  if (field.field_count > 0) {
    Json record = fieldsType(contract, field.first_field, field.field_count);
    return list || optional ? listOf(std::move(record)) : record;
  }
  const std::string name = typeName(field.value_kind);
  return list ? listOf(Json{name}) : Json{optional ? name + "?" : name};
}

Json fieldsType(const Contract& contract, std::uint16_t first, std::uint16_t count) {
  Json made = Json::object();
  for (const dwe_ui_result_field& field : contract.fields(first, count)) {
    made.set(field.name, fieldType(contract, field));
  }
  return made;
}

// A list of at most one answer: empty when the game answers nothing.
Json answerType(const Contract& contract, const Entry& entry) {
  if (entry.result == nullptr) {
    return listOf(Json{typeName(entry.desc->value_kind)});
  }
  Json record = fieldsType(contract, entry.result->first_field, entry.result->field_count);
  return listOf((entry.result->flags & DWE_UI_RESULT_LIST) != 0 ? listOf(std::move(record))
                                                                : std::move(record));
}

Json commandType(Json args, Json result) {
  return objectOf({{"args", std::move(args)}, {"result", std::move(result)}});
}

Json settings(const Contract& contract) {
  Json state = Json::object();
  for (const std::uint8_t kind : {DWE_UI_K_SETTING, DWE_UI_K_OPTION}) {
    for (const Entry* entry : contract.named(kind)) {
      if (kind == DWE_UI_K_OPTION && contract.find(DWE_UI_K_SETTING, entry->name()) != nullptr) {
        continue;
      }
      const Json value{typeName(entry->desc->value_kind) + "?"};
      state.set(entry->name(), entry->indexed()
                                   ? listOf(objectOf({{"at", Json{"string"}}, {"value", value}}))
                                   : value);
    }
  }
  return objectOf({{"state", std::move(state)}});
}

Json events(const Contract& contract) {
  Json made = Json::object();
  for (const Entry* entry : contract.named(DWE_UI_K_EVENT)) {
    made.set(entry->name(),
             entry->result == nullptr
                 ? Json::object()
                 : fieldsType(contract, entry->result->first_field, entry->result->field_count));
  }
  return objectOf({{"events", std::move(made)}});
}

// What the UI sends: commands (an option is one too) and reports.
Json sent(const Contract& contract, std::initializer_list<std::uint8_t> kinds) {
  Json made = Json::object();
  for (const std::uint8_t kind : kinds) {
    for (const Entry* entry : contract.named(kind)) {
      if (kind == DWE_UI_K_OPTION && contract.find(DWE_UI_K_COMMAND, entry->name()) != nullptr) {
        continue;
      }
      Json args = objectOf({{"value", Json{sentType(*entry) + "?"}}});
      if (entry->indexed()) {
        args.set("at", listOf(Json{"string"}));
      }
      made.set(entry->name(), commandType(std::move(args), Json{"boolean"}));
    }
  }
  return objectOf({{"commands", std::move(made)}});
}

// The arguments travel as the JSON text of a list: the contract's table does not type them.
Json asked(const Contract& contract, std::uint8_t kind) {
  Json made = Json::object();
  for (const Entry* entry : contract.named(kind)) {
    made.set(entry->name(),
             commandType(objectOf({{"args", Json{"string"}}}),
                         kind == DWE_UI_K_QUERY ? answerType(contract, *entry)
                                                : objectOf({{"asked", Json{"boolean"}},
                                                            {"reason", Json{"string?"}}})));
  }
  return objectOf({{"commands", std::move(made)}});
}

Json screens(const Contract& contract) {
  Json state = Json::object();
  for (std::uint32_t at = 0; at < contract.table().screen_count; ++at) {
    Json args = Json::object();
    for (const Entry* argument : contract.arguments(at)) {
      args.set(argument->name(), Json{typeName(argument->desc->value_kind) + "?"});
    }
    state.set(contract.screen(at), objectOf({{"open", Json{"boolean"}},
                                             {"modal", Json{"boolean"}},
                                             {"args", std::move(args)}}));
  }
  return objectOf({{"state", std::move(state)}});
}

Json host() {
  const Json text{"string"};
  const Json number{"number"};
  const Json flag{"boolean"};
  const Json nothing = Json::object();
  return objectOf(
      {{"state", objectOf({{"look", objectOf({{"width", number},
                                              {"height", number},
                                              {"unit", number},
                                              {"language", text},
                                              {"skin", text},
                                              {"textFont", number}})},
                           {"device", text},
                           {"controls", text},
                           {"top", text},
                           {"map", text},
                           {"scrolled", number}})},
       {"events",
        objectOf({{"step", objectOf({{"step", text}})}, {"wheel", objectOf({{"down", flag}})}})},
       {"commands",
        objectOf(
            {{"ready", commandType(objectOf({{"screens", listOf(text)}}), nothing)},
             {"open", commandType(objectOf({{"screen", text}, {"modal", flag}}), nothing)},
             {"close", commandType(objectOf({{"screen", text}}), nothing)},
             {"cue", commandType(objectOf({{"cue", text}}), nothing)},
             {"texts", commandType(objectOf({{"keys", listOf(text)}}), listOf(text))},
             {"text", commandType(objectOf({{"key", text},
                                            {"values",
                                             listOf(objectOf({{"name", text}, {"value", text}}))}}),
                                  text)},
             {"languages", commandType(nothing, listOf(text))},
             {"prompt",
              commandType(objectOf({{"action", text}}), objectOf({{"label", text},
                                                                  {"symbol", text},
                                                                  {"kind", text},
                                                                  {"face", text},
                                                                  {"touch", Json{"boolean"}},
                                                                  {"position", text}}))},
             {"image",
              commandType(objectOf({{"reference", text}}),
                          objectOf({{"src", text}, {"width", number}, {"height", number}}))}})}});
}

} // namespace

std::string hostSchema(const Contract& contract) {
  Json modules = objectOf({{module::Setting, settings(contract)},
                           {module::Event, events(contract)},
                           {module::Command, sent(contract, {DWE_UI_K_COMMAND, DWE_UI_K_OPTION})},
                           {module::Report, sent(contract, {DWE_UI_K_REPORT})},
                           {module::Query, asked(contract, DWE_UI_K_QUERY)},
                           {module::Action, asked(contract, DWE_UI_K_ACTION)},
                           {module::Screen, screens(contract)},
                           {module::Host, host()}});
  return objectOf({{"version", Json{0.0}}, {"modules", std::move(modules)}}).dump();
}

} // namespace dw_ui_modern
