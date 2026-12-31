export const colors = {
  // Primary Brand Palette (User-specified)
  navy: '#142B4A',
  navy950: '#0E2038',
  navy900: '#142B4A',
  navy800: '#1B3A63',
  navy700: '#244A7C',

  royal: '#2563EB',
  royal700: '#1D4ED8',
  royal600: '#2563EB',
  royal500: '#3B82F6',
  royal400: '#60A5FA',

  // Light Blue Tints
  sky300: '#93C5FD',
  sky200: '#BFDBFE',
  sky100: '#DBEAFE',
  ice50: '#EFF6FF',
  canvas: '#F4F8FD',

  // Neutrals (WCAG AA+ contrast tuned)
  white: '#FFFFFF',
  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#5B6B82',
  slate400: '#8A99AE',
  slate300: '#CBD5E1',
  slate200: '#DCE5F2',
  slate100: '#F1F5FA',

  // Semantic Status
  success: '#059669',
  successLight: '#D1FAE5',
  successText: '#065F46',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  warningText: '#92400E',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  dangerText: '#991B1B',
  info: '#0284C7',
  infoLight: '#E0F2FE',
  infoText: '#075985',
  gold: '#D97706',
  goldLight: '#FEF3C7',
  goldText: '#92400E',

  // Surfaces & Borders
  borderLight: '#E2ECFA',
  borderFocus: '#2563EB',
  overlayDark: 'rgba(14, 32, 56, 0.55)',
} as const;

/** 4pt/8pt consistent spacing rhythm */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

/** Accessible layout & touch target constants */
export const layout = {
  minTouchTarget: 48,
  screenPadding: 16,
  cardPadding: 16,
  inputHeight: 50,
  maxContentWidth: 560,
} as const;

/** Consistent rounded corners */
export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 28,
  pill: 999,
} as const;

/** Soft Navy-tinted elevation shadows (Android + iOS) */
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  soft: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    shadowColor: '#142B4A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#142B4A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 7,
  },
} as const;

/** Consistent Typography Hierarchy */
export const typography = {
  display: { fontSize: 30, fontWeight: '800' as const, lineHeight: 36, letterSpacing: -0.6 },
  h1: { fontSize: 24, fontWeight: '800' as const, lineHeight: 31, letterSpacing: -0.4 },
  h2: { fontSize: 20, fontWeight: '700' as const, lineHeight: 27, letterSpacing: -0.25 },
  h3: { fontSize: 17, fontWeight: '700' as const, lineHeight: 24, letterSpacing: -0.1 },
  title: { fontSize: 15, fontWeight: '700' as const, lineHeight: 21 },
  body: { fontSize: 14.5, fontWeight: '400' as const, lineHeight: 22 },
  bodyMedium: { fontSize: 14.5, fontWeight: '500' as const, lineHeight: 21 },
  button: { fontSize: 15, fontWeight: '700' as const, letterSpacing: 0.15 },
  caption: { fontSize: 12.5, fontWeight: '500' as const, lineHeight: 18 },
  micro: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.5 },
} as const;

export const gradients = {
  navyHero: ['#142B4A', '#1B3A63', '#2563EB'] as const,
  royalCard: ['#2563EB', '#3B82F6'] as const,
  deepNavy: ['#142B4A', '#1E3F6B'] as const,
  lightSky: ['#EFF6FF', '#DBEAFE'] as const,
  softSurface: ['#FFFFFF', '#F4F8FD'] as const,
};
