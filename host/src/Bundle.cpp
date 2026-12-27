#include "Bundle.hpp"

#include <format>
#include <fstream>
#include <random>
#include <utility>
#include <vector>

namespace dw_ui_modern {
namespace {

constexpr std::string_view AppFolder = "/app/";
constexpr int NameTries = 16;

// The type a pack keeps the app's PNG files under, or a release would make textures of them.
constexpr std::string_view KeptPicture = ".picture";
constexpr std::string_view Picture = ".png";

std::vector<std::string> filesUnder(const dwe_ui_host& host, const std::string& prefix) {
  std::vector<std::string> ids;
  host.files->list(
      host.user, prefix.data(), static_cast<std::uint32_t>(prefix.size()),
      [](void* found, const char* id, std::uint32_t length) {
        static_cast<std::vector<std::string>*>(found)->emplace_back(id, length);
      },
      &ids);
  return ids;
}

std::optional<std::filesystem::path> freshFolder() {
  std::random_device random;
  std::error_code error;
  const std::filesystem::path root = std::filesystem::temp_directory_path(error);
  for (int tries = 0; !error && tries < NameTries; ++tries) {
    std::filesystem::path path =
        root / std::format("dw-ui-modern-{:08x}{:08x}", random(), random());
    if (std::filesystem::create_directory(path, error)) {
      std::filesystem::permissions(path, std::filesystem::perms::owner_all, error);
      return path;
    }
  }
  return std::nullopt;
}

std::optional<std::string> copy(const dwe_ui_host& host, const std::string& id,
                                std::string_view name, const std::filesystem::path& folder) {
  const auto length = static_cast<std::uint32_t>(id.size());
  dwe_ui_file_source source{};
  const std::uint8_t* data = nullptr;
  std::uint64_t bytes = 0;
  if (host.files->find(host.user, id.data(), length, &source) == 0) {
    return std::format("{} is missing", id);
  }
  std::filesystem::path target =
      (folder / name).parent_path() / std::string_view{source.file_name, source.file_name_length};
  if (host.files->read(host.user, id.data(), length, &data, &bytes) == 0) {
    return std::format("{} cannot be read", id);
  }
  if (target.extension() == KeptPicture) {
    target.replace_extension(Picture);
  }
  std::error_code error;
  std::filesystem::create_directories(target.parent_path(), error);
  std::ofstream out{target, std::ios::binary};
  out.write(reinterpret_cast<const char*>(data), static_cast<std::streamsize>(bytes));
  host.files->release(host.user, data);
  return out ? std::nullopt : std::optional{std::format("{} cannot be written", target.string())};
}

} // namespace

std::expected<Bundle, std::string> Bundle::open(const dwe_ui_host& host, std::string_view folder) {
  const std::string prefix = std::string{folder} + std::string{AppFolder};
  const std::vector<std::string> ids = filesUnder(host, prefix);
  if (ids.empty()) {
    return std::unexpected{std::format("{} holds no UI", prefix)};
  }
  std::optional<std::filesystem::path> path = freshFolder();
  if (!path) {
    return std::unexpected{std::string{"no temporary folder for the UI"}};
  }
  Bundle bundle{std::move(*path)};
  for (const std::string& id : ids) {
    if (auto why = copy(host, id, std::string_view{id}.substr(prefix.size()), bundle.path_)) {
      return std::unexpected{std::move(*why)};
    }
  }
  return bundle;
}

Bundle::Bundle(Bundle&& other) noexcept : path_{std::exchange(other.path_, {})} {}

Bundle& Bundle::operator=(Bundle&& other) noexcept {
  std::swap(path_, other.path_);
  return *this;
}

Bundle::~Bundle() {
  if (!path_.empty()) {
    std::error_code error;
    std::filesystem::remove_all(path_, error);
  }
}

} // namespace dw_ui_modern
