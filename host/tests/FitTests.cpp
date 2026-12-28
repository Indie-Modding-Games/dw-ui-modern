#include <doctest/doctest.h>

#include "Fit.hpp"

namespace dw_ui_modern {
namespace {

TEST_CASE("the menus of a monitor grow in half steps") {
  CHECK(unitOf(1280, 720, 1.0F, Fit::Monitor) == doctest::Approx(1.0F));
  CHECK(unitOf(1920, 1080, 1.0F, Fit::Monitor) == doctest::Approx(1.0F));
  CHECK(unitOf(2560, 1440, 1.0F, Fit::Monitor) == doctest::Approx(1.5F));
  CHECK(unitOf(3840, 2160, 1.0F, Fit::Monitor) == doctest::Approx(2.0F));
  CHECK(unitOf(640, 480, 1.0F, Fit::Monitor) == doctest::Approx(2.0F / 3.0F));
  CHECK(unitOf(1920, 1080, 1.5F, Fit::Monitor) == doctest::Approx(1.5F));
}

TEST_CASE("a phone, and a screen drawn whole, fill the window") {
  CHECK(unitOf(1920, 1080, 1.0F, Fit::Window) == doctest::Approx(1.5F));
  CHECK(unitOf(2400, 1080, 1.0F, Fit::Window) == doctest::Approx(1.5F));
  CHECK(unitOf(1280, 1280, 1.0F, Fit::Window) == doctest::Approx(1.0F));
  CHECK(fillsWindow("main_menu"));
  CHECK_FALSE(fillsWindow("pause_menu"));
}

} // namespace
} // namespace dw_ui_modern
