export const colors = {
  // Primary Navy & Royal Blue Palette
  navy950: '#0A1628',
  navy900: '#0F2342',
  navy800: '#16325C',
  navy700: '#1E4073',
  royal700: '#1E40AF',
  royal600: '#1D4ED8',
  royal500: '#2563EB',
  royal400: '#3B82F6',
  sky300: '#93C5FD',
  sky200: '#BFDBFE',
  sky100: '#DBEAFE',
  ice50: '#F0F6FF',
  canvas: '#F4F7FC',

  // Neutrals
  white: '#FFFFFF',
  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748B',
  slate400: '#94A3B8',
  slate300: '#CBD5E1',
  slate200: '#E2E8F0',
  slate100: '#F1F5F9',

  // Semantic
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
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 26,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#0F2342',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#0A1628',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 6,
  },
  soft: {
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
} as const;

export const typography = {
  display: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  h1: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.4 },
  h2: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.2 },
  h3: { fontSize: 17, fontWeight: '700' as const },
  title: { fontSize: 15, fontWeight: '700' as const },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21 },
  bodyMedium: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 17 },
  micro: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.3 },
} as const;

export const gradients = {
  navyHero: ['#0A1628', '#14305B', '#1D4ED8'] as const,
  royalCard: ['#1D4ED8', '#2563EB', '#3B82F6'] as const,
  deepNavy: ['#0A1628', '#16325C'] as const,
  lightSky: ['#EFF6FF', '#DBEAFE'] as const,
};
