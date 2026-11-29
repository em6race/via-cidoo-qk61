export type StudioEffectCategory =
  | 'all'
  | 'static'
  | 'ambient'
  | 'rainbow'
  | 'reactive';

export type EffectMeta = {
  key: string;
  labelKey: string;
  category: Exclude<StudioEffectCategory, 'all'>;
};

export const BACKLIGHT_EFFECT_CATALOG: Record<string, EffectMeta> = {
  none: {key: 'none', labelKey: 'effect.none', category: 'static'},
  solid_color: {
    key: 'solid_color',
    labelKey: 'effect.solid_color',
    category: 'static',
  },
  alphas_mods: {
    key: 'alphas_mods',
    labelKey: 'effect.alphas_mods',
    category: 'static',
  },
  gradient_up_down: {
    key: 'gradient_up_down',
    labelKey: 'effect.gradient_up_down',
    category: 'static',
  },
  gradient_left_right: {
    key: 'gradient_left_right',
    labelKey: 'effect.gradient_left_right',
    category: 'static',
  },
  breathing: {
    key: 'breathing',
    labelKey: 'effect.breathing',
    category: 'ambient',
  },
  band_sat: {key: 'band_sat', labelKey: 'effect.band_sat', category: 'rainbow'},
  band_val: {key: 'band_val', labelKey: 'effect.band_val', category: 'rainbow'},
  band_pinwheel_sat: {
    key: 'band_pinwheel_sat',
    labelKey: 'effect.band_pinwheel_sat',
    category: 'rainbow',
  },
  band_pinwheel_val: {
    key: 'band_pinwheel_val',
    labelKey: 'effect.band_pinwheel_val',
    category: 'rainbow',
  },
  band_spiral_sat: {
    key: 'band_spiral_sat',
    labelKey: 'effect.band_spiral_sat',
    category: 'rainbow',
  },
  band_spiral_val: {
    key: 'band_spiral_val',
    labelKey: 'effect.band_spiral_val',
    category: 'rainbow',
  },
  cycle_all: {
    key: 'cycle_all',
    labelKey: 'effect.cycle_all',
    category: 'rainbow',
  },
  cycle_left_right: {
    key: 'cycle_left_right',
    labelKey: 'effect.cycle_left_right',
    category: 'rainbow',
  },
  cycle_up_down: {
    key: 'cycle_up_down',
    labelKey: 'effect.cycle_up_down',
    category: 'rainbow',
  },
  cycle_out_in: {
    key: 'cycle_out_in',
    labelKey: 'effect.cycle_out_in',
    category: 'rainbow',
  },
  cycle_out_in_dual: {
    key: 'cycle_out_in_dual',
    labelKey: 'effect.cycle_out_in_dual',
    category: 'rainbow',
  },
  rainbow_moving_chevron: {
    key: 'rainbow_moving_chevron',
    labelKey: 'effect.rainbow_moving_chevron',
    category: 'rainbow',
  },
  cycle_pinwheel: {
    key: 'cycle_pinwheel',
    labelKey: 'effect.cycle_pinwheel',
    category: 'rainbow',
  },
  cycle_spiral: {
    key: 'cycle_spiral',
    labelKey: 'effect.cycle_spiral',
    category: 'rainbow',
  },
  dual_beacon: {
    key: 'dual_beacon',
    labelKey: 'effect.dual_beacon',
    category: 'rainbow',
  },
  rainbow_beacon: {
    key: 'rainbow_beacon',
    labelKey: 'effect.rainbow_beacon',
    category: 'rainbow',
  },
  rainbow_pinwheels: {
    key: 'rainbow_pinwheels',
    labelKey: 'effect.rainbow_pinwheels',
    category: 'rainbow',
  },
  flower_blooming: {
    key: 'flower_blooming',
    labelKey: 'effect.flower_blooming',
    category: 'ambient',
  },
  raindrops: {
    key: 'raindrops',
    labelKey: 'effect.raindrops',
    category: 'ambient',
  },
  jellybean_raindrops: {
    key: 'jellybean_raindrops',
    labelKey: 'effect.jellybean_raindrops',
    category: 'ambient',
  },
  hue_breathing: {
    key: 'hue_breathing',
    labelKey: 'effect.hue_breathing',
    category: 'ambient',
  },
  hue_pendulum: {
    key: 'hue_pendulum',
    labelKey: 'effect.hue_pendulum',
    category: 'ambient',
  },
  hue_wave: {
    key: 'hue_wave',
    labelKey: 'effect.hue_wave',
    category: 'ambient',
  },
  pixel_flow: {
    key: 'pixel_flow',
    labelKey: 'effect.pixel_flow',
    category: 'ambient',
  },
  digital_rain: {
    key: 'digital_rain',
    labelKey: 'effect.digital_rain',
    category: 'ambient',
  },
  solid_reactive: {
    key: 'solid_reactive',
    labelKey: 'effect.solid_reactive',
    category: 'reactive',
  },
  solid_reactive_wide: {
    key: 'solid_reactive_wide',
    labelKey: 'effect.solid_reactive_wide',
    category: 'reactive',
  },
  solid_reactive_multiwide: {
    key: 'solid_reactive_multiwide',
    labelKey: 'effect.solid_reactive_multiwide',
    category: 'reactive',
  },
  solid_reactive_cross: {
    key: 'solid_reactive_cross',
    labelKey: 'effect.solid_reactive_cross',
    category: 'reactive',
  },
  solid_reactive_multicross: {
    key: 'solid_reactive_multicross',
    labelKey: 'effect.solid_reactive_multicross',
    category: 'reactive',
  },
  solid_reactive_nexus: {
    key: 'solid_reactive_nexus',
    labelKey: 'effect.solid_reactive_nexus',
    category: 'reactive',
  },
  solid_reactive_multinexus: {
    key: 'solid_reactive_multinexus',
    labelKey: 'effect.solid_reactive_multinexus',
    category: 'reactive',
  },
  splash: {key: 'splash', labelKey: 'effect.splash', category: 'reactive'},
  multisplash: {
    key: 'multisplash',
    labelKey: 'effect.multisplash',
    category: 'reactive',
  },
  solid_splash: {
    key: 'solid_splash',
    labelKey: 'effect.solid_splash',
    category: 'reactive',
  },
  solid_multisplash: {
    key: 'solid_multisplash',
    labelKey: 'effect.solid_multisplash',
    category: 'reactive',
  },
  starlight: {
    key: 'starlight',
    labelKey: 'effect.starlight',
    category: 'ambient',
  },
  starlight_dual_hue: {
    key: 'starlight_dual_hue',
    labelKey: 'effect.starlight_dual_hue',
    category: 'ambient',
  },
  starlight_dual_sat: {
    key: 'starlight_dual_sat',
    labelKey: 'effect.starlight_dual_sat',
    category: 'ambient',
  },
  riverflow: {
    key: 'riverflow',
    labelKey: 'effect.riverflow',
    category: 'ambient',
  },
};

export const LOGO_EFFECT_LABEL_KEYS: Record<string, string> = {
  none: 'logoEffect.none',
  wave: 'logoEffect.wave',
  'fixed wave': 'logoEffect.fixed_wave',
  fixed_wave: 'logoEffect.fixed_wave',
  spectrum: 'logoEffect.spectrum',
  breathe: 'logoEffect.breathe',
  light: 'logoEffect.light',
  shutdown: 'logoEffect.shutdown',
};

export function classifyBacklightEffect(
  rawName: string,
): Exclude<StudioEffectCategory, 'all'> {
  return BACKLIGHT_EFFECT_CATALOG[rawName]?.category ?? 'ambient';
}

export function getBacklightEffectLabel(
  rawName: string,
  t: (key: string, opts?: Record<string, any>) => string,
): string {
  const meta = BACKLIGHT_EFFECT_CATALOG[rawName];
  if (meta) {
    return t(meta.labelKey, {defaultValue: rawName});
  }
  return rawName
    .split('_')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

export function getLogoEffectLabel(
  rawName: string,
  t: (key: string, opts?: Record<string, any>) => string,
): string {
  const key = LOGO_EFFECT_LABEL_KEYS[rawName];
  if (key) {
    return t(key, {defaultValue: rawName});
  }
  return rawName
    .split(/[_\s]+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}
