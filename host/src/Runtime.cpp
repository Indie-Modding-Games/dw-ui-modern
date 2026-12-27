#include "Runtime.hpp"

#include <array>
#include <format>

namespace dw_ui_modern {
namespace {

void forwardLog(void* user, OrionLogLevel level, const char* message) {
  log(*static_cast<const dwe_ui_host*>(user), static_cast<std::uint32_t>(level), message);
}

} // namespace

void log(const dwe_ui_host& host, std::uint32_t level, std::string_view message) {
  if (host.log != nullptr) {
    const std::string line = std::format("ui: orion: {}", message);
    host.log->write(host.user, level, line.data(), static_cast<std::uint32_t>(line.size()));
  }
}

std::expected<Runtime, std::string>
Runtime::start(const dwe_ui_host& host, const std::string& folder, const std::string& schema) {
  std::array<char, 512> error{};
  const OrionConfig config{.abi_version = ORION_ABI_VERSION,
                           .bundle_dir = folder.c_str(),
                           .host_schema_json = schema.c_str(),
                           .width = 1.0F,
                           .height = 1.0F,
                           .scale = 1.0F,
                           .log = &forwardLog,
                           .log_user = const_cast<dwe_ui_host*>(&host),
                           .community = false,
                           .memory_limit = 0,
                           .time_limit_ms = 0};
  OrionRuntime* runtime = orion_runtime_new(&config, error.data(), error.size());
  if (runtime == nullptr) {
    return std::unexpected{std::string{error.data()}};
  }
  return Runtime{host, runtime};
}

void Runtime::check(OrionStatus status, std::string_view what) {
  if (status == ORION_STATUS_OK || stopped_) {
    return;
  }
  stopped_ = status == ORION_STATUS_LIMIT_EXCEEDED || status == ORION_STATUS_CRASHED;
  log(*host_, DWE_UI_LOG_ERROR, std::format("{}: {}", what, orion_last_error(get())));
}

void Runtime::setState(const std::string& key, const Json& value) {
  check(orion_set_state(get(), key.c_str(), value.dump().c_str()), key);
}

void Runtime::emit(const std::string& name, const Json& payload) {
  check(orion_emit(get(), name.c_str(), payload.dump().c_str()), name);
}

void Runtime::reply(std::uint64_t id, const Json& result) {
  check(orion_reply(get(), id, result.dump().c_str(), nullptr), "reply");
}

void Runtime::refuse(std::uint64_t id, const std::string& why) {
  check(orion_reply(get(), id, nullptr, why.c_str()), "reply");
}

void Runtime::addFont(std::span<const std::uint8_t> file, const std::string& family,
                      std::uint16_t weight) {
  check(orion_add_font(get(), file.data(), file.size(), family.c_str(), weight), family);
}

bool Runtime::update(double milliseconds) {
  bool changed = false;
  check(orion_update(get(), milliseconds, &changed), "update");
  return changed;
}

} // namespace dw_ui_modern
