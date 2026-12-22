#pragma once

#include <dwe_ui_backend.h>

#include <expected>
#include <filesystem>
#include <string>
#include <string_view>

namespace dw_ui_modern {

// A UI's bundle out of the packs in a folder of its own, since the runtime reads only folders. The
// folder goes with this object.
class Bundle {
public:
  // `folder` is the asset folder of the UI's addon.yaml; the bundle is its `app` folder.
  [[nodiscard]] static std::expected<Bundle, std::string> open(const dwe_ui_host& host,
                                                               std::string_view folder);
  Bundle(const Bundle&) = delete;
  Bundle& operator=(const Bundle&) = delete;
  Bundle(Bundle&& other) noexcept;
  Bundle& operator=(Bundle&& other) noexcept;
  ~Bundle();

  [[nodiscard]] const std::filesystem::path& path() const { return path_; }

private:
  explicit Bundle(std::filesystem::path path) : path_{std::move(path)} {}

  std::filesystem::path path_;
};

} // namespace dw_ui_modern
