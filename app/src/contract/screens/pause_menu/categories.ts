import type { Option } from "./options";

/** Some options that belong together, under the key of a text; "" for those that need no title. */
interface Section {
  title: string;
  names: readonly string[];
}

export interface Category {
  id: string;
  /** The key of its name. */
  name: string;
  sections: readonly Section[];
}

/**
 * The options by what they are about. The game's own tabs keep most of them in one. The names are
 * texts that the game has in every language; those the player has no row for are the developer's.
 */
export const CATEGORIES: readonly Category[] = [
  {
    id: "general",
    name: "controls.group.general",
    sections: [
      {
        title: "",
        names: [
          "style",
          "difficulty",
          "language",
          "autosave",
          "auto_pause",
          "game_speed",
          "controls",
          "touch_scale",
          "touch_opacity",
          "walk_control",
          "sprint",
        ],
      },
    ],
  },
  {
    id: "world",
    name: "world_map.level_world",
    sections: [
      {
        title: "",
        names: [
          "weather_effects",
          "roaming_rare_chance",
          "rare_items",
          "extra_toilets",
          "notebook_hints",
          "world_map",
          "generous_talk",
          "angemon_event_zone",
          "whamon_in_water",
        ],
      },
      {
        title: "world_map.service.shop",
        names: ["shop_job_mode", "card_shop", "bulk_trades", "shop_extras", "shop_job_bar"],
      },
    ],
  },
  {
    id: "partner",
    name: "partner_menu.nav.partner",
    sections: [
      {
        title: "partner_menu.tab.care",
        names: [
          "poop_cleanup",
          "gym_sessions",
          "walk_as_rookie",
          "choose_egg_after_lives_lost",
          "care_menu",
          "care_bubbles",
          "optional_partner_name",
          "long_names",
        ],
      },
      {
        title: "digibuddy.evolution",
        names: [
          "evolution_requirements",
          "evolution_timer_info",
          "canonical_stages",
          "random_eligible_evolution",
          "skip_evolution",
          "hold_to_cancel_evolution",
          "remember_chart_place",
        ],
      },
      { title: "partner_menu.tab.status", names: ["status_extras", "favorite_food"] },
    ],
  },
  {
    id: "battle",
    name: "controls.group.battle",
    sections: [
      {
        title: "shop_job.haggle.rules",
        names: [
          "battle_system",
          "battle_start_stance",
          "boosted_techniques",
          "wild_evolution",
          "battle_bits",
        ],
      },
      {
        title: "tournament.match.speed",
        names: ["battle_speed", "quick_battle_start", "fast_tallies"],
      },
      {
        title: "pause_menu.display_mode",
        names: ["enemy_hp_bars", "damage_arrows", "battle_bag_filter"],
      },
    ],
  },
  {
    id: "graphics",
    name: "pause_menu.tab.graphics",
    sections: [
      { title: "pause_menu.style", names: ["map_art", "item_art", "chibi_style"] },
      {
        title: "pause_menu.display_mode",
        names: [
          "fullscreen",
          "vsync",
          "refresh_rate",
          "frame_limit",
          "graphics.mode",
          "widescreen_pictures",
        ],
      },
      {
        title: "pause_menu.graphics_preset.quality",
        names: [
          "graphics_preset",
          "auto_quality",
          "render_scale",
          "hd_scenery",
          "scenery_quality",
          "texture_filter",
          "antialiasing",
          "model_characters",
        ],
      },
      {
        title: "tamer_look.tab",
        names: [
          "weather",
          "seasons",
          "enhanced_lighting",
          "shadows",
          "vivid_colors",
          "living_maps",
          "camera_depth",
          "smooth_motion",
          "frame_tall_partner",
          "reduce_flashes",
        ],
      },
    ],
  },
  {
    id: "sound",
    name: "pause_menu.tab.sound",
    sections: [
      {
        title: "",
        names: [
          "music_volume",
          "effects_volume",
          "nature_volume",
          "island_nature",
          "continuous_music",
          "reverb",
        ],
      },
    ],
  },
  {
    id: "interface",
    name: "pause_menu.tab.interface",
    sections: [
      {
        title: "controls.group.menus",
        names: [
          "ui_skin",
          "ui_addon",
          "ui_scale",
          "notebook_style",
          "card_motion",
          "card_figures",
          "reduced_motion",
          "menu_vitals",
          "animated_icons",
          "name_spacing",
        ],
      },
      {
        title: "pause_menu.minimap",
        names: ["minimap", "minimap_enemies", "minimap_items"],
      },
      {
        title: "controls.group.field",
        names: [
          "digital_time",
          "need_meters",
          "need_bubble_style",
          "need_bubble_stack",
          "danger_alert",
          "translated_signs",
          "save_notice",
          "farm_bubble",
        ],
      },
    ],
  },
  {
    id: "online",
    name: "controls.group.online",
    sections: [
      {
        title: "",
        names: ["coop_difficulty", "coop_roam", "coop_open_to_join", "stream_effects"],
      },
    ],
  },
];

/** Where an option that is in no category goes, by the tab that the game gives it. */
const OTHERWISE: Readonly<Record<string, string>> = {
  graphics: "graphics",
  sound: "sound",
  interface: "interface",
};

const NAMED = new Set(CATEGORIES.flatMap(({ sections }) => sections.flatMap(({ names }) => names)));

/** The options of the game that are in no category, as those it has got since. */
const othersIn = ({ id }: Category, options: readonly Option[]): Option[] =>
  options.filter(({ name, tab }) => !NAMED.has(name) && (OTHERWISE[tab] ?? "general") === id);

export interface FilledSection {
  title: string;
  options: readonly Option[];
}

/** The options of a category in its order, without the sections that have none. */
export function sectionsOf(
  category: Category,
  options: readonly Option[],
): readonly FilledSection[] {
  const byName = new Map<string, Option>(options.map((option) => [option.name, option]));
  const found = category.sections.map(({ title, names }) => ({
    title,
    options: names.flatMap((name) => byName.get(name) ?? []),
  }));
  const others = othersIn(category, options);
  const last = found.at(-1)!;
  return [...found.slice(0, -1), { ...last, options: [...last.options, ...others] }].filter(
    (section) => section.options.length > 0,
  );
}

export const optionsOf = (category: Category, options: readonly Option[]): readonly Option[] =>
  sectionsOf(category, options).flatMap((section) => section.options);
