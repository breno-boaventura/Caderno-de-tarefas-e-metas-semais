import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp, Minus, Plus, RotateCcw, X } from 'lucide-react';
import { formatCycleRangeLabel, WEEKDAY_OPTIONS } from '../lib/cycle';
import { WeeklyItem } from '../types';

interface ExecuteViewProps {
  items: WeeklyItem[];
  loading: boolean;
  resetDayOfWeek: number;
  rolloverNotice: string | null;
  onDismissNotice: () => void;
  onToggleTask: (item: WeeklyItem) => void;
  onStepGoal: (item: WeeklyItem, delta: number) => void;
  onGoToPlan: () => void;
}

export function ExecuteView({
  items,
  loading,
  resetDayOfWeek,
  rolloverNotice,
  onDismissNotice,
  onToggleTask,
  onStepGoal,
  onGoToPlan,
}: ExecuteViewProps) {
  const [showCompleted, setShowCompleted] = useState(true);

  const activeWeekItems = items.filter((item) => item.scope === 'this_week');
  const pendingItems = activeWeekItems.filter((item) => !item.completed);
  const completedItems = activeWeekItems.filter((item) => item.completed);

  const totalCount = activeWeekItems.length;
  const doneCount = completedItems.length;
  const completionPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const resetDayLabel =
    WEEKDAY_OPTIONS.find((d) => d.value === resetDayOfWeek)?.label ?? 'Domingo';
  const cycleRange = formatCycleRangeLabel(resetDayOfWeek);

  return (
    <section className="space-y-8" aria-label="Tarefas e metas desta semana">
      {rolloverNotice && (
        <div
          className="rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 shrink-0" style={{ color: 'var(--accent)' }} />
            <p className="text-base font-medium">{rolloverNotice}</p>
          </div>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label="Fechar aviso"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Cabeçalho focado na semana atual */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
              Para executar esta semana
            </h1>
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              <span>{cycleRange}</span>
              <span aria-hidden="true"> · </span>
              <span>Renova todo {resetDayLabel.toLowerCase()}</span>
            </p>
          </div>

          {totalCount > 0 && (
            <div className="font-mono-tabular text-base sm:text-lg font-semibold whitespace-nowrap">
              {doneCount} de {totalCount} concluídas ({completionPct}%)
            </div>
          )}
        </div>

        {totalCount > 0 && (
          <div
            className="h-2.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${completionPct}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        )}
      </div>

      {/* Estado de carregamento */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-24 rounded-2xl animate-pulse"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            />
          ))}
        </div>
      )}

      {/* Estado vazio */}
      {!loading && totalCount === 0 && (
        <div
          className="rounded-3xl p-8 sm:p-12 text-center space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Sua lista da semana está livre
            </h2>
            <p className="text-base sm:text-lg" style={{ color: 'var(--text-muted)' }}>
              Cadastre tarefas para marcar com um toque ou metas com contador para acompanhar
              ao longo da semana.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToPlan}
            className="min-h-[56px] px-8 py-4 rounded-2xl text-lg font-semibold inline-flex items-center justify-center gap-3 transition-transform active:scale-[0.98] hover:opacity-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-foreground)',
            }}
          >
            <span>Cadastrar tarefas e metas</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Tarefas e metas pendentes */}
      {!loading && pendingItems.length > 0 && (
        <div className="space-y-4">
          {pendingItems.map((item) => {
            if (item.kind === 'task') {
              return (
                <div
                  key={item.id}
                  className="rounded-2xl p-5 sm:p-6 flex items-center gap-5 transition-transform"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(item)}
                    aria-label={`Concluir tarefa ${item.title}`}
                    className="w-14 h-14 min-w-[56px] min-h-[56px] rounded-2xl flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '2px solid var(--accent)',
                      color: 'var(--accent)',
                    }}
                  >
                    <Check className="w-7 h-7 opacity-25" />
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xl sm:text-2xl font-semibold leading-snug break-words">
                      {item.title}
                    </p>
                    {item.isRecurring && (
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Recorrente toda semana
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            const progress = Math.min(
              100,
              Math.round((item.currentCount / Math.max(1, item.targetCount)) * 100),
            );

            return (
              <div
                key={item.id}
                className="rounded-2xl p-5 sm:p-6 space-y-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xl sm:text-2xl font-semibold leading-snug break-words">
                      {item.title}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      <span>Meta semanal</span>
                      {item.isRecurring && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Recorrente</span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => onStepGoal(item, -1)}
                      disabled={item.currentCount <= 0}
                      aria-label={`Diminuir progresso de ${item.title}`}
                      className="w-13 h-13 min-w-[52px] min-h-[52px] rounded-xl flex items-center justify-center transition-transform active:scale-95 disabled:opacity-35 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface-subtle)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <Minus className="w-6 h-6" />
                    </button>

                    <div className="min-w-[76px] text-center font-mono-tabular text-xl sm:text-2xl font-semibold">
                      {item.currentCount} / {item.targetCount}
                    </div>

                    <button
                      type="button"
                      onClick={() => onStepGoal(item, 1)}
                      disabled={item.currentCount >= item.targetCount}
                      aria-label={`Aumentar progresso de ${item.title}`}
                      className="w-13 h-13 min-w-[52px] min-h-[52px] rounded-xl flex items-center justify-center transition-transform active:scale-95 disabled:opacity-35 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-foreground)',
                      }}
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div
                  className="h-3 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-surface-subtle)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tudo concluído */}
      {!loading && totalCount > 0 && pendingItems.length === 0 && (
        <div
          className="rounded-2xl p-6 sm:p-8 text-center space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <p className="font-display text-2xl font-semibold">
            Tudo concluído por aqui nesta semana!
          </p>
          <p className="text-base" style={{ color: 'var(--text-muted)' }}>
            Você pode adiantar algo na aba Planejar ou aguardar a renovação automática de{' '}
            {resetDayLabel.toLowerCase()}.
          </p>
        </div>
      )}

      {/* Itens concluídos */}
      {!loading && completedItems.length > 0 && (
        <div className="pt-2 space-y-3">
          <button
            type="button"
            onClick={() => setShowCompleted((v) => !v)}
            className="min-h-[44px] px-2 py-2 flex items-center gap-2 text-base font-semibold cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>Concluídas ({completedItems.length})</span>
            {showCompleted ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>

          {showCompleted && (
            <div className="space-y-3">
              {completedItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 opacity-70"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() =>
                        item.kind === 'goal' ? onStepGoal(item, -1) : onToggleTask(item)
                      }
                      aria-label={`Desmarcar ${item.title}`}
                      className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-foreground)',
                      }}
                    >
                      <Check className="w-6 h-6" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="text-lg sm:text-xl font-medium line-through break-words">
                        {item.title}
                      </p>
                      {item.kind === 'goal' && (
                        <p
                          className="text-sm font-mono-tabular"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          Meta batida: {item.currentCount} / {item.targetCount}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
