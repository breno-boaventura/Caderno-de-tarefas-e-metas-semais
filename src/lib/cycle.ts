export interface WeekdayOption {
  value: number;
  label: string;
  shortLabel: string;
}

export const WEEKDAY_OPTIONS: WeekdayOption[] = [
  { value: 0, label: 'Domingo', shortLabel: 'Dom' },
  { value: 1, label: 'Segunda-feira', shortLabel: 'Seg' },
  { value: 2, label: 'Terça-feira', shortLabel: 'Ter' },
  { value: 3, label: 'Quarta-feira', shortLabel: 'Qua' },
  { value: 4, label: 'Quinta-feira', shortLabel: 'Qui' },
  { value: 5, label: 'Sexta-feira', shortLabel: 'Sex' },
  { value: 6, label: 'Sábado', shortLabel: 'Sáb' },
];

export function getCycleStartDate(date: Date, resetDayOfWeek: number): Date {
  const safeDay = Math.max(0, Math.min(6, Math.floor(resetDayOfWeek)));
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const currentDay = localMidnight.getDay();
  const diff = (currentDay - safeDay + 7) % 7;
  localMidnight.setDate(localMidnight.getDate() - diff);
  return localMidnight;
}

export function formatCycleKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentCycleKey(resetDayOfWeek: number, now = new Date()): string {
  return formatCycleKey(getCycleStartDate(now, resetDayOfWeek));
}

export function getNextRenewalDate(resetDayOfWeek: number, now = new Date()): Date {
  const start = getCycleStartDate(now, resetDayOfWeek);
  const next = new Date(start);
  next.setDate(start.getDate() + 7);
  return next;
}

export function formatShortDatePt(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  })
    .format(date)
    .replace('.', '');
}

export function formatCycleRangeLabel(resetDayOfWeek: number, now = new Date()): string {
  const start = getCycleStartDate(now, resetDayOfWeek);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return `${formatShortDatePt(start)} – ${formatShortDatePt(end)}`;
}

export function getNextRenewalLabel(resetDayOfWeek: number, now = new Date()): string {
  const next = getNextRenewalDate(resetDayOfWeek, now);
  const weekday = WEEKDAY_OPTIONS.find((d) => d.value === resetDayOfWeek)?.label ?? 'Domingo';
  return `${weekday}, ${formatShortDatePt(next)}`;
}
