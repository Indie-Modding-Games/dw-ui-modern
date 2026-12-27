#pragma once

#include <dwe_ui_backend.h>
#include <orion.h>

#include <expected>
#include <memory>
#include <span>
#include <string>
#include <string_view>

#include "Json.hpp"

namespace dw_ui_modern {

void log(const dwe_ui_host& host, std::uint32_t level, std::string_view message);

struct RuntimeEnd {
  void operator()(OrionRuntime* runtime) const { orion_runtime_free(runtime); }
};

// The runtime of the UI. A call it refuses is logged with what it was about; one that broke its
// limits or crashed stays silent after that.
class Runtime {
public:
  [[nodiscard]] static std::expected<Runtime, std::string>
  start(const dwe_ui_host& host, const std::string& folder, const std::string& schema);

  [[nodiscard]] OrionRuntime* get() const { return runtime_.get(); }
  void setState(const std::string& key, const Json& value);
  void emit(const std::string& name, const Json& payload);
  void reply(std::uint64_t id, const Json& result);
  void refuse(std::uint64_t id, const std::string& why);
  void addFont(std::span<const std::uint8_t> file, const std::string& family, std::uint16_t weight);
  // Whether the picture changed.
  bool update(double milliseconds);
  void check(OrionStatus status, std::string_view what);

private:
  Runtime(const dwe_ui_host& host, OrionRuntime* runtime) : host_{&host}, runtime_{runtime} {}

  const dwe_ui_host* host_;
  std::unique_ptr<OrionRuntime, RuntimeEnd> runtime_;
  bool stopped_ = false;
};

} // namespace dw_ui_modern
