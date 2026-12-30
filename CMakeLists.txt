# The Orion UI as a backend of dw-engine, which adds this folder with DWE_UI_BACKEND_DIRS=orion=<this folder> and
# links the target ui_backend_orion. tools/stage-orion.sh fills build/orion first.
cmake_minimum_required(VERSION 3.28)
project(dw_ui_modern LANGUAGES C CXX)

set(ORION_TARGET "" CACHE STRING "Rust's name of the system built for; empty takes it from CMake")
include(cmake/OrionLibrary.cmake)
add_orion_library(${CMAKE_CURRENT_SOURCE_DIR}/build/orion)

add_library(ui_backend_orion STATIC
    host/src/Answers.cpp
    host/src/Atlas.cpp
    host/src/Backend.cpp
    host/src/Bridge.cpp
    host/src/Bundle.cpp
    host/src/GameFonts.cpp
    host/src/Contract.cpp
    host/src/Fit.cpp
    host/src/Json.cpp
    host/src/MapGround.cpp
    host/src/MapPaint.cpp
    host/src/Mesh.cpp
    host/src/Minimap.cpp
    host/src/MinimapDisc.cpp
    host/src/MinimapMarks.cpp
    host/src/Painter.cpp
    host/src/PictureQueue.cpp
    host/src/Pictures.cpp
    host/src/Runtime.cpp
    host/src/Schema.cpp
    host/src/Screens.cpp
    host/src/Table.cpp)
target_include_directories(ui_backend_orion PRIVATE host/src)
target_link_libraries(ui_backend_orion PUBLIC dwe::ui_backend_abi PRIVATE orion_capi)
dwe_apply_options(ui_backend_orion)

# What a package of the game with this backend carries: the screens, the licences, and UI_ADDONS at its root, which tells
# the launcher that this game can open them.
set(screens ${CMAKE_CURRENT_SOURCE_DIR}/packs/ui_modern/ui/addons/modern/app/app.js)
install(CODE "if(NOT EXISTS \"${screens}\")
    message(FATAL_ERROR \"The screens are not built: run tools/build-app.sh\")
endif()")
install(DIRECTORY packs/ DESTINATION packs)
install(FILES UI_ADDONS DESTINATION .)
install(FILES ${ORION_LICENSES} DESTINATION licenses/orion RENAME library.txt)
install(FILES build/screens-licenses.txt DESTINATION licenses/orion RENAME screens.txt)

# The same as a library a pack can name (DWE_UI_PLUGINS).
add_library(dw_ui_modern_plugin MODULE EXCLUDE_FROM_ALL host/src/Plugin.cpp)
target_link_libraries(dw_ui_modern_plugin PRIVATE ui_backend_orion)
set_target_properties(dw_ui_modern_plugin PROPERTIES PREFIX "" OUTPUT_NAME orion_backend)
dwe_apply_options(dw_ui_modern_plugin)

# A bundle of tools/bundle.sh ends here: it has neither tools nor tests.
if(NOT EXISTS ${CMAKE_CURRENT_SOURCE_DIR}/host/tests)
    return()
endif()

add_executable(dw_ui_modern_schema EXCLUDE_FROM_ALL host/tools/schema_main.cpp)
target_include_directories(dw_ui_modern_schema PRIVATE host/src)
target_link_libraries(dw_ui_modern_schema PRIVATE ui_backend_orion dwe::ui_contract)
dwe_apply_options(dw_ui_modern_schema)
if(NOT WIN32)
    target_link_options(dw_ui_modern_schema PRIVATE -static-libstdc++)
endif()

if(BUILD_TESTING)
    file(GLOB test_sources CONFIGURE_DEPENDS ${CMAKE_CURRENT_SOURCE_DIR}/host/tests/*.cpp)
    add_executable(dw_ui_modern_tests ${test_sources})
    target_include_directories(dw_ui_modern_tests PRIVATE host/src ${CMAKE_SOURCE_DIR}/packages/ui_contract/tests)
    target_link_libraries(dw_ui_modern_tests PRIVATE ui_backend_orion orion_capi dwe::ui_answers dwe::ui_contract
        dwe::ui_backend dwe_test_ui_packs)
    target_compile_definitions(dw_ui_modern_tests PRIVATE
        DWE_GAME_PACK="${CMAKE_SOURCE_DIR}/packages/content/packs/game"
        DW_UI_MODERN_SCHEMA="${CMAKE_CURRENT_SOURCE_DIR}/app/host.schema.json"
        DW_UI_MODERN_APP="${CMAKE_CURRENT_SOURCE_DIR}/packs/ui_modern/ui/addons/modern/app")
    dwe_apply_options(dw_ui_modern_tests)
    add_test(NAME "dw-ui-modern: the Orion backend" COMMAND dw_ui_modern_tests)
endif()
