import bits from "../../assets/market/bits.png";
import championBody from "../../assets/market/champion_body.png";
import championFront from "../../assets/market/champion_front.png";
import championStrip from "../../assets/market/champion_strip.png";
import classicBody from "../../assets/market/classic_body.png";
import classicFront from "../../assets/market/classic_front.png";
import classicStrip from "../../assets/market/classic_strip.png";
import darknessBody from "../../assets/market/darkness_body.png";
import darknessFront from "../../assets/market/darkness_front.png";
import darknessStrip from "../../assets/market/darkness_strip.png";
import fireBody from "../../assets/market/fire_body.png";
import fireFront from "../../assets/market/fire_front.png";
import fireStrip from "../../assets/market/fire_strip.png";
import iceBody from "../../assets/market/ice_body.png";
import iceFront from "../../assets/market/ice_front.png";
import iceStrip from "../../assets/market/ice_strip.png";
import lock from "../../assets/market/lock.png";
import natureBody from "../../assets/market/nature_body.png";
import natureFront from "../../assets/market/nature_front.png";
import natureStrip from "../../assets/market/nature_strip.png";
import points from "../../assets/market/points.png";
import rareBody from "../../assets/market/rare_body.png";
import rareFront from "../../assets/market/rare_front.png";
import rareStrip from "../../assets/market/rare_strip.png";
import rarity0 from "../../assets/market/rarity_0.png";
import rarity1 from "../../assets/market/rarity_1.png";
import rarity2 from "../../assets/market/rarity_2.png";
import rarity3 from "../../assets/market/rarity_3.png";
import setChampion from "../../assets/market/set_champion.png";
import setClassic from "../../assets/market/set_classic.png";
import setDarkness from "../../assets/market/set_darkness.png";
import setFire from "../../assets/market/set_fire.png";
import setIce from "../../assets/market/set_ice.png";
import setNature from "../../assets/market/set_nature.png";
import setRare from "../../assets/market/set_rare.png";
import setStory from "../../assets/market/set_story.png";
import shine from "../../assets/market/shine_square.png";
import stepDone from "../../assets/market/step_done.png";
import stepOpen from "../../assets/market/step_open.png";

export const ICONS = {
  bits,
  points,
  lock,
  shine,
  "rarity-0": rarity0,
  "rarity-1": rarity1,
  "rarity-2": rarity2,
  "rarity-3": rarity3,
  "step-open": stepOpen,
  "step-done": stepDone,
} as const;

export const SET_SIGNS: Readonly<Record<string, string>> = {
  fire: setFire,
  ice: setIce,
  nature: setNature,
  darkness: setDarkness,
  rare: setRare,
  story: setStory,
  classic: setClassic,
  champion: setChampion,
};

type PackPart = "front" | "body" | "strip";

/** Of our own, for a game without the packs' pictures. */
export const OWN_PACKS: Readonly<Record<string, Record<PackPart, string>>> = {
  fire: { front: fireFront, body: fireBody, strip: fireStrip },
  ice: { front: iceFront, body: iceBody, strip: iceStrip },
  nature: { front: natureFront, body: natureBody, strip: natureStrip },
  darkness: { front: darknessFront, body: darknessBody, strip: darknessStrip },
  rare: { front: rareFront, body: rareBody, strip: rareStrip },
  classic: { front: classicFront, body: classicBody, strip: classicStrip },
  champion: { front: championFront, body: championBody, strip: championStrip },
};
