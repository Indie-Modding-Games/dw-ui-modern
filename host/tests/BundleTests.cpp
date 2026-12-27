#include <doctest/doctest.h>

#include <filesystem>
#include <map>
#include <string>
#include <string_view>

#include "../src/Bundle.hpp"

namespace dw_ui_modern {
namespace {

struct Files {
  std::map<std::string, std::string, std::less<>> names;
  std::string bytes = "bytes";
};

const Files& filesOf(void* user) {
  return *static_cast<const Files*>(user);
}

int read(void* user, const char* /*id*/, std::uint32_t /*length*/, const std::uint8_t** data,
         std::uint64_t* bytes) {
  const std::string& kept = filesOf(user).bytes;
  *data = reinterpret_cast<const std::uint8_t*>(kept.data());
  *bytes = kept.size();
  return 1;
}

void release(void* /*user*/, const std::uint8_t* /*data*/) {}

int find(void* user, const char* id, std::uint32_t length, dwe_ui_file_source* source) {
  const auto& names = filesOf(user).names;
  const auto found = names.find(std::string_view{id, length});
  if (found == names.end()) {
    return 0;
  }
  source->file_name = found->second.data();
  source->file_name_length = static_cast<std::uint32_t>(found->second.size());
  return 1;
}

void list(void* user, const char* prefix, std::uint32_t length,
          void (*each)(void*, const char*, std::uint32_t), void* eachUser) {
  for (const auto& [id, name] : filesOf(user).names) {
    if (id.starts_with(std::string_view{prefix, length})) {
      each(eachUser, id.data(), static_cast<std::uint32_t>(id.size()));
    }
  }
}

} // namespace

TEST_CASE("the pictures of a pack get the name the screens call them by") {
  Files files{.names = {{"ui/app/app", "app.js"}, {"ui/app/pictures/arrow", "arrow.picture"}}};
  dwe_ui_host_files calls{};
  calls.size = sizeof(calls);
  calls.read = read;
  calls.release = release;
  calls.find = find;
  calls.list = list;
  dwe_ui_host host{};
  host.user = &files;
  host.files = &calls;

  const auto bundle = Bundle::open(host, "ui");
  REQUIRE(bundle.has_value());
  CHECK(std::filesystem::exists(bundle->path() / "app.js"));
  CHECK(std::filesystem::exists(bundle->path() / "pictures" / "arrow.png"));
}

} // namespace dw_ui_modern
