/**
 * Central design tokens — "Indigo Night".
 *
 * A deep ink base with warm brass and ivory type, plus a disciplined set of
 * jewel category inks (grouped warm/cool so they read as one family). Category
 * colours are accents only — rules, seals, tiny labels — never large fills.
 * Gradients are low-chroma single-hue washes used as atmosphere behind heroes;
 * photography (assets/ nodes|categories) is the content layer above them.
 *
 * Everything reads from here so spacing, type, color, shadow and motion stay
 * consistent across every screen instead of magic numbers scattered through
 * components. Fonts are loaded once in `app/_layout.tsx` and referenced by
 * `family` here.
 */

import type { TextStyle } from 'react-native';

export const fonts = {
  // Display serif for titles/headings (Playfair Display).
  display: 'PlayfairDisplay_700Bold',
  displaySemibold: 'PlayfairDisplay_600SemiBold',
  displayMedium: 'PlayfairDisplay_500Medium',
  displayRegular: 'PlayfairDisplay_400Regular',
  // Italic accents for pull-quotes / verses.
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  // Clean humanist sans for body and UI.
  body: 'System',
} as const;

export const colors = {
  // Deep ink surfaces with a faint cool cast.
  background: '#0B0D12', // page
  surface: '#12151C', // cards
  surfaceRaised: '#191D26', // elevated panels
  surfaceMuted: '#222732', // muted fills / wells
  surfaceSoft: '#2A303C', // hover / active wells
  border: '#242A36',
  borderStrong: '#363E4D',

  // Text hierarchy on ink.
  text: '#F3EEE3',
  textMuted: '#BDB6A8',
  textSubtle: '#8D8779',
  textOnPrimary: '#17120A',

  // Brand — warm brass / gold.
  primary: '#D9A441',
  primarySoft: '#241E12',
  primarySoftBorder: '#4A3B1E',
  accent: '#C2603C', // burnt vermilion
  accentSoft: '#2B1913',
  gold: '#D9A441',

  // Functional.
  grounded: '#5BBF83', // app-sourced chat answers (emerald)
  groundedBg: '#0F1F18',
  groundedBorder: '#284636',
  ungrounded: '#D9A441', // general-knowledge (brass)
  ungroundedBg: '#221B0F',
  ungroundedBorder: '#4A3B1E',
  danger: '#E07A5F',
  dangerBg: '#2A1512',
  overlay: 'rgba(8, 10, 15, 0.66)',

  // Jewel category inks — accents only, tuned to one lightness band.
  deity: '#E5B662', // brass
  story: '#D18CA1', // madder rose
  festival: '#DE7A4E', // vermilion
  practice: '#6DBA90', // jade
  concept: '#84A3DE', // lapis
  textGem: '#A995E0', // amethyst
  verse: '#59BFB5', // peacock teal
  temple: '#D09466', // sandstone
} as const;

/** Per-node-type accent tints keyed by type string (mirrors GraphQL GQLNodeType). */
export const categoryColors: Record<string, string> = {
  deity: colors.deity,
  story: colors.story,
  festival: colors.festival,
  practice: colors.practice,
  concept: colors.concept,
  text: colors.textGem,
  verse: colors.verse,
  temple: colors.temple,
} as const;

export const typeColor = (t: string): string => categoryColors[t] ?? colors.textSubtle;

/** Keyed aurora gradient stops per node type — low-chroma ink washes. */
export const typeGradients: Record<string, [string, string, string]> = {
  deity: ['#241E12', '#141821', '#0B0D12'],
  story: ['#221820', '#141821', '#0B0D12'],
  festival: ['#251811', '#141821', '#0B0D12'],
  practice: ['#11201A', '#121A1B', '#0B0D12'],
  concept: ['#141C2B', '#131821', '#0B0D12'],
  text: ['#1E1828', '#151721', '#0B0D12'],
  verse: ['#10211F', '#121A1C', '#0B0D12'],
  temple: ['#201A12', '#151820', '#0B0D12'],
} as const;

export const typeGradientOf = (t: string): [string, string, string] =>
  typeGradients[t] ?? ['#161A22', '#12151C', '#0B0D12'];

/**
 * Shared gradient recipes. Kept scarce on purpose: heroes, tile scrims, the
 * gold foil rule and the primary button are the only places gradient is used.
 */
export const gradients = {
  /** Gold foil for hairlines, seals and small accents (never body text). */
  goldFoil: ['#F2D28C', '#D9A441', '#A87B2C'] as [string, string, string],
  /** Bottom scrim for text over photography. */
  inkFade: ['rgba(11, 13, 18, 0)', 'rgba(11, 13, 18, 0.86)'] as [string, string],
  /** Stronger scrim when a title sits over a busy photo. */
  inkFadeStrong: ['rgba(11, 13, 18, 0)', 'rgba(11, 13, 18, 0.96)'] as [string, string],
  /** Raised card sheen — barely-there top light. */
  cardSheen: ['rgba(255, 255, 255, 0.045)', 'rgba(255, 255, 255, 0)'] as [string, string],
  /** Primary button gradient. */
  primary: ['#E9C680', '#D9A441'] as [string, string],
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  screen: 16,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/** Box shadows for ink surfaces (soft black glows). */
export const shadows = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 34,
    elevation: 12,
  },
  glow: {
    shadowColor: '#D9A441',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
} as const;

/** Shared motion defaults. */
export const animation = {
  spring: { friction: 7, tension: 90, useNativeDriver: true },
  springPress: { friction: 5, tension: 260, useNativeDriver: true },
  duration: { fast: 120, base: 220, slow: 380 },
  easingPress: 90,
  stagger: 45,
} as const;

export const opacity = {
  pressed: 0.6,
  disabled: 0.4,
  faded: 0.55,
} as const;

/** Typography scale — serif display for headings, sans for body/UI. */
export const typography: {
  /** Display / hero / detail titles — serif */
  display: TextStyle;
  /** Section / card headings — serif */
  heading: TextStyle;
  /** Card titles / nav — serif semibold */
  cardTitle: TextStyle;
  /** Body text — sans */
  body: TextStyle;
  /** Emphasized body — sans semibold */
  bodyStrong: TextStyle;
  /** Small print, captions, chips, labels — sans */
  caption: TextStyle;
  /** Small print emphasized — sans semibold */
  captionStrong: TextStyle;
  /** Eyebrow/labels — uppercase sans, letter-spaced */
  eyebrow: TextStyle;
  /** Pull-quote / verse — serif italic */
  quote: TextStyle;
  /** Serif accent heading (index pages) */
  serifHeading: TextStyle;
} = {
  display: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.text,
  },
  heading: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '600',
    color: colors.text,
  },
  cardTitle: {
    fontFamily: fonts.displaySemibold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
  },
  body: { fontSize: 15, lineHeight: 23, color: colors.text, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, color: colors.text, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, color: colors.textMuted, fontWeight: '400' },
  captionStrong: { fontSize: 13, lineHeight: 18, color: colors.text, fontWeight: '600' },
  eyebrow: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSubtle,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  quote: {
    fontFamily: fonts.displayItalic,
    fontSize: 21,
    lineHeight: 30,
    color: colors.text,
  },
  serifHeading: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
    color: colors.text,
  },
} as const;