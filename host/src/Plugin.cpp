#include <dwe_ui_backend.h>

extern "C" int dwe_ui_backend_entry_orion(std::uint32_t, const dwe_ui_host*,
                                          const dwe_ui_backend_api**, char*, std::uint32_t);

extern "C" DWE_UI_API int dwe_ui_backend_entry(std::uint32_t hostAbi, const dwe_ui_host* host,
                                               const dwe_ui_backend_api** out, char* error,
                                               std::uint32_t capacity) {
  return dwe_ui_backend_entry_orion(hostAbi, host, out, error, capacity);
}
