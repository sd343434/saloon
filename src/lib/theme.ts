export const colors = {
  bg: '#F7F9F8',
  card: '#FFFFFF',
  field: '#F2F5F4',
  primary: '#1F5D50',
  primaryDark: '#164439',
  primarySoft: '#E5F0ED',
  accent: '#F2A93B',
  accentSoft: '#FEF3DF',
  text: '#14231E',
  muted: '#7B8A85',
  border: '#E8EDEB',
  success: '#1F9D6B',
  successSoft: '#E1F5EC',
  warning: '#B8730A',
  warningSoft: '#FDF0D8',
  danger: '#D4455A',
  dangerSoft: '#FCE8EB',
  info: '#3A6BCB',
  infoSoft: '#E5EDFC',
};

export const gradients = {
  brand: ['#143F35', '#2B7A69'] as const,
  men: ['#123A31', '#2B7A69'] as const,
  women: ['#1F5D50', '#5FA892'] as const,
};

export const radius = 18;
export const shadow = { boxShadow: '0 6px 20px rgba(20, 35, 30, 0.06)' };

export const fonts = {
  regular: 'Tajawal_400Regular',
  medium: 'Tajawal_500Medium',
  bold: 'Tajawal_700Bold',
  black: 'Tajawal_800ExtraBold',
};
export type FontWeight = keyof typeof fonts;
