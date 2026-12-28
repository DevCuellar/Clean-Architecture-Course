// Paleta y tipografía de "Mis Garantías", extraídas del prototipo de referencia para que la UI luzca idéntica.
// Se define aparte del tema genérico de la plantilla (theme.ts) porque es el sistema visual propio de esta app.
// Centralizar los hex y las familias de fuente aquí evita que cada componente invente sus propios colores.

import type { WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';

export const Palette = {
  // Fondos
  bg: '#F4F1EA',
  bgAlt: '#E7E2D8',
  surface: '#FFFDF8',
  surfaceSunken: '#ECE7DC',
  segmentTrack: '#E9E4D9',
  segmentTrackAlt: '#EFEBE2',
  toggleOff: '#D6D0C3',

  // Tinta
  ink: '#1B1A17',
  inkInverse: '#F4F1EA',
  textSecondary: '#6E6A60',
  textTertiary: '#4A473F',
  mutedOnDark: '#CFC9BB',
  mutedOnDark2: '#B9B3A5',

  // Acentos
  green: '#22694C',
  greenSoft: '#7FBF9B',
  greenBg: '#DCEBDF',
  amber: '#E7A93F',
  amberBg: '#F6E5C4',
  amberInk: '#8A5208',
  red: '#D9735E',
  redBg: '#F2DAD3',
  redInk: '#9A3523',

  border: 'rgba(27,26,23,.08)',
  borderStrong: 'rgba(27,26,23,.15)',
  divider: 'rgba(27,26,23,.06)',
} as const;

// Familias tipográficas. Los nombres coinciden con los de Google Fonts cargados en la web (src/app/+html.tsx);
// react-native-web los mapea a CSS font-family. En nativo caen a la fuente del sistema (la verificación visual
// se hace en web, donde se ven las fuentes reales). El peso se controla con fontWeight en cada estilo.
export const Font = {
  display: "Bricolage Grotesque, Geist, system-ui, sans-serif",
  sans: "Geist, system-ui, sans-serif",
  mono: "Geist Mono, ui-monospace, 'SF Mono', Menlo, monospace",
} as const;

// Colores de garantía en segmentos de la línea de tiempo (fábrica / meses extra / póliza).
export const SegmentColor = {
  base: '#1B1A17',
  months: '#7FBF9B',
  policy: '#E7A93F',
} as const;

// Mapea el estado de dominio ('active'|'expiring'|'expired') a su etiqueta en español y sus colores.
export interface StatusStyle {
  label: string;
  fg: string;
  bg: string;
}

export const STATUS_STYLE: Record<WarrantyStatus, StatusStyle> = {
  active: { label: 'Vigente', fg: Palette.green, bg: Palette.greenBg },
  expiring: { label: 'Por vencer', fg: Palette.amberInk, bg: Palette.amberBg },
  expired: { label: 'Vencida', fg: Palette.redInk, bg: Palette.redBg },
};
