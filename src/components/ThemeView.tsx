import { AlertTriangle, Check, RotateCcw } from 'lucide-react';
import {
  DEFAULT_THEME,
  deriveSurfaceFromBackground,
  getContrastRatio,
  THEME_PRESETS,
} from '../lib/theme';
import { ThemeConfig } from '../types';

interface ThemeViewProps {
  theme: ThemeConfig;
  onChangeTheme: (nextTheme: ThemeConfig, immediate?: boolean) => void;
}

const BG_SWATCHES = ['#F8F4EC', '#FFFFFF', '#EDF2EB', '#F2E9E4', '#15171A', '#101522'];
const TEXT_SWATCHES = ['#1F1B16', '#111827', '#1E3A2F', '#3B2820', '#F4F1EA', '#E2E8F0'];
const ACCENT_SWATCHES = ['#1E4D40', '#1D4ED8', '#9A3412', '#6D28D9', '#D9A441', '#5DA9E9'];

export function ThemeView({ theme, onChangeTheme }: ThemeViewProps) {
  const contrastRatio = getContrastRatio(theme.backgroundColor, theme.textColor);
  const surfaceContrast = getContrastRatio(theme.surfaceColor, theme.textColor);
  const minContrast = Math.min(contrastRatio, surfaceContrast);
  const isReadable = minContrast >= 4.5;

  function selectPreset(preset: (typeof THEME_PRESETS)[number]) {
    onChangeTheme(
      {
        presetId: preset.presetId,
        backgroundColor: preset.backgroundColor,
        surfaceColor: preset.surfaceColor,
        textColor: preset.textColor,
        accentColor: preset.accentColor,
      },
      true,
    );
  }

  function updateBackground(hex: string) {
    const upper = hex.toUpperCase();
    onChangeTheme(
      {
        ...theme,
        presetId: 'custom',
        backgroundColor: upper,
        surfaceColor: deriveSurfaceFromBackground(upper),
      },
      false,
    );
  }

  function updateTextColor(hex: string) {
    onChangeTheme(
      {
        ...theme,
        presetId: 'custom',
        textColor: hex.toUpperCase(),
      },
      false,
    );
  }

  function updateAccentColor(hex: string) {
    onChangeTheme(
      {
        ...theme,
        presetId: 'custom',
        accentColor: hex.toUpperCase(),
      },
      false,
    );
  }

  return (
    <section className="space-y-10" aria-label="Personalizar paleta de cores">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            Paleta de cores
          </h1>
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Escolha um estilo pronto ou personalize livremente a cor de fundo, do texto das tarefas
            e dos botões.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeTheme(DEFAULT_THEME, true)}
          className="min-h-[48px] px-5 py-2.5 rounded-xl text-base font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restaurar Papel Quente</span>
        </button>
      </div>

      {/* Pré-visualização ao vivo */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Prévia da sua tela de tarefas</h2>
          <p
            className="text-sm font-medium inline-flex items-center gap-2 font-mono-tabular"
            style={{ color: isReadable ? 'var(--text-muted)' : '#B91C1C' }}
          >
            {!isReadable && <AlertTriangle className="w-4 h-4" />}
            <span>
              Contraste {minContrast.toFixed(1)}:1 ·{' '}
              {isReadable ? 'Leitura nítida' : 'Contraste baixo — ajuste fundo ou texto'}
            </span>
          </p>
        </div>

        <div
          className="rounded-3xl p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-foreground)',
              }}
            >
              <Check className="w-7 h-7" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-semibold">
                Ler 20 páginas antes de dormir
              </p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Recorrente toda semana
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Paletas prontas */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">Paletas prontas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEME_PRESETS.map((preset) => {
            const isSelected = theme.presetId === preset.presetId;
            return (
              <button
                key={preset.presetId}
                type="button"
                onClick={() => selectPreset(preset)}
                className="rounded-2xl p-5 text-left space-y-4 transition-transform active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: preset.surfaceColor,
                  color: preset.textColor,
                  border: isSelected
                    ? `2px solid ${preset.accentColor}`
                    : '1px solid rgba(128,128,128,0.25)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-semibold">{preset.name}</span>
                  {isSelected && (
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: preset.accentColor,
                        color: preset.presetId.includes('noturno') || preset.presetId.includes('indigo')
                          ? '#141414'
                          : '#FFFFFF',
                      }}
                    >
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </div>
                <p className="text-sm opacity-75">{preset.subtitle}</p>
                <div className="flex items-center gap-2 pt-1">
                  <span
                    className="w-8 h-8 rounded-lg border border-black/15"
                    style={{ backgroundColor: preset.backgroundColor }}
                    title="Fundo"
                  />
                  <span
                    className="w-8 h-8 rounded-lg border border-black/15"
                    style={{ backgroundColor: preset.textColor }}
                    title="Texto"
                  />
                  <span
                    className="w-8 h-8 rounded-lg border border-black/15"
                    style={{ backgroundColor: preset.accentColor }}
                    title="Destaque"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Personalização livre */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold">Ajuste manual das cores</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <ColorPickerCard
            label="Cor do fundo"
            description="Fundo geral do aplicativo"
            value={theme.backgroundColor}
            swatches={BG_SWATCHES}
            onChange={updateBackground}
          />
          <ColorPickerCard
            label="Cor do texto das tarefas"
            description="Escrita principal das tarefas e títulos"
            value={theme.textColor}
            swatches={TEXT_SWATCHES}
            onChange={updateTextColor}
          />
          <ColorPickerCard
            label="Cor dos botões e destaque"
            description="Botões principais, checks e barras"
            value={theme.accentColor}
            swatches={ACCENT_SWATCHES}
            onChange={updateAccentColor}
          />
        </div>
      </div>
    </section>
  );
}

interface ColorPickerCardProps {
  label: string;
  description: string;
  value: string;
  swatches: string[];
  onChange: (hex: string) => void;
}

function ColorPickerCard({
  label,
  description,
  value,
  swatches,
  onChange,
}: ColorPickerCardProps) {
  return (
    <div
      className="rounded-2xl p-5 space-y-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-hairline)',
      }}
    >
      <div>
        <p className="text-lg font-semibold">{label}</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          {description}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <label className="relative cursor-pointer shrink-0">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={label}
            className="sr-only"
          />
          <span
            className="block w-14 h-14 rounded-2xl border"
            style={{
              backgroundColor: value,
              borderColor: 'var(--border-hairline)',
            }}
          />
        </label>
        <div className="font-mono-tabular text-base font-semibold">{value}</div>
      </div>

      <div className="flex flex-wrap gap-2">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            aria-label={`Escolher cor ${hex} para ${label}`}
            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: hex,
              border:
                value.toUpperCase() === hex.toUpperCase()
                  ? '3px solid var(--accent)'
                  : '1px solid var(--border-hairline)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
