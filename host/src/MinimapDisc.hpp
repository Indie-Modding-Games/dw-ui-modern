#pragma once

#include "Mesh.hpp"
#include "MinimapLook.hpp"

namespace dw_ui_modern {

struct Disc {
  Point centre;
  float radius = 0.0F;
};

// `colour` is of the whole disc, and `uv` of its centre
// and its rim to the right and below when it shows a picture.
void addDisc(Mesh& mesh, const Disc& disc, const Colour& colour, Point uv, Point uvRadius = {});

// Rings with soft edges, from `inner` to `outer` pixels out of the rim.
void addBand(Mesh& mesh, const Disc& disc, float inner, float outer, const Colour& colour,
             Point texel);
// The day: the sky's colours from midnight at the lower left over noon at the top to midnight at
// the lower right.
void addDay(Mesh& mesh, const Disc& disc, float inner, float outer, float opacity, Point texel);

} // namespace dw_ui_modern
