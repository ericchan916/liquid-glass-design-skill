import type { GlassOptics } from './glass-layer'

/**
 * Optical presets calibrated for immediate, crystal-clear Apple Liquid Glass refraction over
 * photography, hero backdrops, video, and dark/saturated stages.
 *
 * Why separate from GlassCard's defaults? GlassCard defaults to tint=0.85 (light) / 0.62 (dark)
 * for high-text-density documentation pages. Over photography, those heavy tints look like flat
 * milky plastic. These presets lock BOTH light and `dark.tint` low (0.08–0.18) and drive strong
 * Glisse-style bezel refraction, dispersion, and specular rim shine.
 */

export const CRYSTAL_PILL_OPTICS: GlassOptics = {
  bendMode: 'bezel',
  bendDepth: 0.92,
  refraction: 2.8,
  zoom: 1.18,
  dispersion: 0.85,
  rimShine: 1.0,
  mirror: 1,
  saturation: 1.75,
  light: 1.35,
  tintColor: '#ffffff',
  borderColor: '#ffffff',
  borderWidth: 1.1,
  borderAlpha: 0.6,
  outlineColor: '#000000',
  outlineAlpha: 0.1,
  shadow: 0.85,
  dark: {
    tint: 0.10,
    tintColor: '#ffffff',
    borderColor: '#ffffff',
    borderAlpha: 0.62,
    outlineColor: '#000000',
    outlineAlpha: 0.12,
  },
}

export const CRYSTAL_TRACK_OPTICS: GlassOptics = {
  bendMode: 'bezel',
  bendDepth: 0.42,
  refraction: 2.2,
  zoom: 1.05,
  dispersion: 0.55,
  rimShine: 0.85,
  mirror: 0.8,
  saturation: 1.55,
  light: 1.15,
  tintColor: '#0e1712',
  borderColor: '#ffffff',
  borderWidth: 1,
  borderAlpha: 0.34,
  outlineColor: '#000000',
  outlineAlpha: 0.1,
  shadow: 0.85,
  dark: {
    tint: 0.16,
    tintColor: '#0e1712',
    borderColor: '#ffffff',
    borderAlpha: 0.38,
    outlineColor: '#000000',
    outlineAlpha: 0.12,
  },
}

export const CRYSTAL_BUTTON_OPTICS: GlassOptics = {
  bendMode: 'bezel',
  bendDepth: 0.88,
  refraction: 2.6,
  zoom: 1.16,
  dispersion: 0.78,
  rimShine: 1.0,
  mirror: 1,
  saturation: 1.7,
  light: 1.3,
  tintColor: '#ffffff',
  borderColor: '#ffffff',
  borderWidth: 1.1,
  borderAlpha: 0.52,
  outlineColor: '#000000',
  outlineAlpha: 0.1,
  shadow: 0.85,
  dark: {
    tint: 0.12,
    tintColor: '#0e1712',
    borderColor: '#ffffff',
    borderAlpha: 0.54,
    outlineColor: '#000000',
    outlineAlpha: 0.12,
  },
}

export const CRYSTAL_CARD_OPTICS: GlassOptics = {
  bendMode: 'bezel',
  bendDepth: 0.48,
  refraction: 2.3,
  zoom: 1.08,
  dispersion: 0.65,
  rimShine: 0.95,
  mirror: 0.9,
  saturation: 1.65,
  light: 1.25,
  tintColor: '#101914',
  borderColor: '#ffffff',
  borderWidth: 1,
  borderAlpha: 0.48,
  outlineColor: '#000000',
  outlineAlpha: 0.1,
  shadow: 0.9,
  dark: {
    tint: 0.18,
    tintColor: '#101914',
    borderColor: '#ffffff',
    borderAlpha: 0.5,
    outlineColor: '#000000',
    outlineAlpha: 0.14,
  },
}
