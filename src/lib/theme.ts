import { ThemeConfig } from '../types';

export interface ThemePreset extends ThemeConfig {
  name: string;
  subtitle: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    presetId: 'papel_quente',
    name: 'Papel Quente',
    subtitle: 'Tons suaves de caderno em papel creme',
    backgroundColor: '#F8F4EC',
    surfaceColor: '#FFFDF8',
    textColor: '#1F1B16',
    accentColor: '#1E4D40',
  },
  {
    presetId: 'linho_claro',
    name: 'Linho Claro',
    subtitle: 'Branco limpo com tinta azul-marinho',
    backgroundColor: '#F3F5F8',
    surfaceColor: '#FFFFFF',
    textColor: '#161B24',
    accentColor: '#1D4ED8',
  },
  {
    presetId: 'salvia_serena',
    name: 'Sálvia Serena',
    subtitle: 'Verde botânico calmo e leitura descansada',
    backgroundColor: '#EDF2EB',
    surfaceColor: '#F8FBF6',
    textColor: '#19241B',
    accentColor: '#2D5A3F',
  },
  {
    presetId: 'grafite_noturno',
    name: 'Grafite Noturno',
    subtitle: 'Escuro aconchegante com alto contraste',
    backgroundColor: '#15171A',
    surfaceColor: '#1F2227',
    textColor: '#F4F1EA',
    accentColor: '#D9A441',
  },
  {
    presetId: 'noite_indigo',
    name: 'Noite Índigo',
    subtitle: 'Azul profundo com escrita clara suave',
    backgroundColor: '#101522',
    surfaceColor: '#192033',
    textColor: '#EEF2FA',
    accentColor: '#5DA9E9',
  },
];

export const DEFAULT_THEME: ThemeConfig = {
  presetId: THEME_PRESETS[0].presetId,
  backgroundColor: THEME_PRESETS[0].backgroundColor,
  surfaceColor: THEME_PRESETS[0].surfaceColor,
  textColor: THEME_PRESETS[0].textColor,
  accentColor: THEME_PRESETS[0].accentColor,
};

export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_REGEX.test(value);
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = isValidHexColor(hex) ? hex.slice(1) : '000000';
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = [r, g, b].map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isLightColor(hex: string): boolean {
  return relativeLuminance(hex) > 0.35;
}

export function mixHex(hexA: string, hexB: string, weightA: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const wA = Math.max(0, Math.min(1, weightA));
  const wB = 1 - wA;
  return rgbToHex(a.r * wA + b.r * wB, a.g * wA + b.g * wB, a.b * wA + b.b * wB);
}

export function deriveSurfaceFromBackground(bgHex: string): string {
  if (!isValidHexColor(bgHex)) return '#FFFFFF';
  if (isLightColor(bgHex)) {
    return mixHex('#FFFFFF', bgHex, 0.7);
  }
  return mixHex('#FFFFFF', bgHex, 0.06);
}

export function applyThemeCssVariables(theme: ThemeConfig): void {
  const root = document.documentElement;
  const bg = isValidHexColor(theme.backgroundColor) ? theme.backgroundColor : DEFAULT_THEME.backgroundColor;
  const surface = isValidHexColor(theme.surfaceColor)
    ? theme.surfaceColor
    : deriveSurfaceFromBackground(bg);
  const text = isValidHexColor(theme.textColor) ? theme.textColor : DEFAULT_THEME.textColor;
  const accent = isValidHexColor(theme.accentColor) ? theme.accentColor : DEFAULT_THEME.accentColor;

  const subtleSurface = isLightColor(bg)
    ? mixHex(text, bg, 0.055)
    : mixHex(text, bg, 0.09);

  const mutedText = mixHex(text, bg, 0.64);
  const { r, g, b } = hexToRgb(text);
  const hairline = `rgba(${r}, ${g}, ${b}, ${isLightColor(bg) ? 0.12 : 0.16})`;
  const accentForeground = isLightColor(accent) ? '#141414' : '#FFFFFF';

  root.style.setProperty('--bg-canvas', bg);
  root.style.setProperty('--bg-surface', surface);
  root.style.setProperty('--bg-surface-subtle', subtleSurface);
  root.style.setProperty('--border-hairline', hairline);
  root.style.setProperty('--text-primary', text);
  root.style.setProperty('--text-muted', mutedText);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-foreground', accentForeground);
}
