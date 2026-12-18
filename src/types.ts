export type ItemKind = 'task' | 'goal';

export type ItemScope = 'this_week' | 'next_week';

export type AppTab = 'execute' | 'plan' | 'theme';

export interface ThemeConfig {
  presetId: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  accentColor: string;
}

export interface UserProfile {
  uid: string;
  resetDayOfWeek: number;
  lastResetCycleKey: string;
  theme: ThemeConfig;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WeeklyItem {
  id: string;
  ownerId: string;
  title: string;
  kind: ItemKind;
  scope: ItemScope;
  isRecurring: boolean;
  completed: boolean;
  currentCount: number;
  targetCount: number;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}
