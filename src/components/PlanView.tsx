import { FormEvent, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Edit3,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { getNextRenewalLabel, WEEKDAY_OPTIONS } from '../lib/cycle';
import { CreateItemInput, UpdateItemInput } from '../hooks/usePlannerData';
import { ItemKind, ItemScope, WeeklyItem } from '../types';

interface PlanViewProps {
  items: WeeklyItem[];
  resetDayOfWeek: number;
  onUpdateResetDay: (dayOfWeek: number) => void;
  onCreateItem: (input: CreateItemInput) => Promise<void>;
  onUpdateItem: (item: WeeklyItem, updates: UpdateItemInput) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
  onManualRollover: () => Promise<void>;
  onGoToExecute: () => void;
}

type ScheduleChoice = 'recurring_now' | 'only_this_week' | 'next_week';

export function PlanView({
  items,
  resetDayOfWeek,
  onUpdateResetDay,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onManualRollover,
  onGoToExecute,
}: PlanViewProps) {
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<ItemKind>('task');
  const [targetCount, setTargetCount] = useState(3);
  const [scheduleChoice, setScheduleChoice] = useState<ScheduleChoice>('recurring_now');
  const [nextWeekRecurring, setNextWeekRecurring] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmRollover, setConfirmRollover] = useState(false);
  const [rollingOver, setRollingOver] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editKind, setEditKind] = useState<ItemKind>('task');
  const [editTarget, setEditTarget] = useState(1);
  const [editRecurring, setEditRecurring] = useState(false);
  const [editScope, setEditScope] = useState<ItemScope>('this_week');

  const recurringItems = items.filter((i) => i.isRecurring);
  const nextWeekOnlyItems = items.filter((i) => i.scope === 'next_week' && !i.isRecurring);
  const thisWeekOneOffItems = items.filter((i) => i.scope === 'this_week' && !i.isRecurring);

  const nextRenewalText = getNextRenewalLabel(resetDayOfWeek);

  async function handleCreateSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean || submitting) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const scope: ItemScope = scheduleChoice === 'next_week' ? 'next_week' : 'this_week';
      const isRecurring =
        scheduleChoice === 'recurring_now'
          ? true
          : scheduleChoice === 'next_week'
          ? nextWeekRecurring
          : false;

      await onCreateItem({
        title: clean,
        kind,
        scope,
        isRecurring,
        targetCount: kind === 'goal' ? targetCount : 1,
      });

      setTitle('');
      setTargetCount(3);
      setFeedback(
        scheduleChoice === 'next_week'
          ? 'Adicionado para a próxima semana.'
          : isRecurring
          ? 'Adicionado à rotina recorrente e à semana atual.'
          : 'Adicionado para esta semana.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(item: WeeklyItem) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditKind(item.kind);
    setEditTarget(item.targetCount);
    setEditRecurring(item.isRecurring);
    setEditScope(item.scope);
  }

  async function saveEdit(item: WeeklyItem) {
    if (!editTitle.trim()) return;
    await onUpdateItem(item, {
      title: editTitle.trim(),
      kind: editKind,
      targetCount: editKind === 'goal' ? editTarget : 1,
      isRecurring: editRecurring,
      scope: editScope,
    });
    setEditingId(null);
  }

  async function handleConfirmRollover() {
    setRollingOver(true);
    try {
      await onManualRollover();
      setConfirmRollover(false);
      onGoToExecute();
    } finally {
      setRollingOver(false);
    }
  }

  return (
    <section className="space-y-10" aria-label="Planejar semana e tarefas recorrentes">
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Planejar e tarefas recorrentes
        </h1>
        <p className="text-base" style={{ color: 'var(--text-muted)' }}>
          Cadastre itens que se repetem toda semana, organize a próxima semana e escolha o dia da
          renovação automática.
        </p>
      </div>

      {/* Formulário de cadastro */}
      <form
        onSubmit={handleCreateSubmit}
        className="rounded-3xl p-6 sm:p-8 space-y-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <h2 className="font-display text-2xl font-semibold">Cadastrar nova tarefa ou meta</h2>

        <div className="space-y-2">
          <label htmlFor="new-item-title" className="block text-base font-semibold">
            O que você quer fazer?
          </label>
          <input
            id="new-item-title"
            type="text"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Caminhar 30 min, Ler livro, Revisar contas"
            className="w-full min-h-[58px] px-5 py-3.5 rounded-2xl text-lg sm:text-xl outline-none transition-shadow focus:ring-2"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-hairline)',
            }}
          />
        </div>

        {/* Tipo: Tarefa ou Meta */}
        <div className="space-y-2.5">
          <span className="block text-base font-semibold">Formato</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setKind('task')}
              className="min-h-[56px] px-5 py-3 rounded-2xl text-base sm:text-lg font-semibold text-left transition-all cursor-pointer"
              style={
                kind === 'task'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }
                  : {
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-hairline)',
                    }
              }
            >
              Tarefa simples (marcar check)
            </button>

            <button
              type="button"
              onClick={() => setKind('goal')}
              className="min-h-[56px] px-5 py-3 rounded-2xl text-base sm:text-lg font-semibold text-left transition-all cursor-pointer"
              style={
                kind === 'goal'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }
                  : {
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-hairline)',
                    }
              }
            >
              Meta com contador (ex: 3 / 5)
            </button>
          </div>
        </div>

        {kind === 'goal' && (
          <div
            className="rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <p className="text-base sm:text-lg font-semibold">Quantas vezes na semana?</p>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Defina o alvo numérico da sua meta semanal
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTargetCount((c) => Math.max(1, c - 1))}
                aria-label="Diminuir alvo"
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                type="number"
                min={1}
                max={1000}
                value={targetCount}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    setTargetCount(Math.max(1, Math.min(1000, val)));
                  }
                }}
                aria-label="Alvo da meta"
                className="w-20 min-h-[48px] text-center rounded-xl font-mono-tabular text-xl font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              />
              <button
                type="button"
                onClick={() => setTargetCount((c) => Math.min(1000, c + 1))}
                aria-label="Aumentar alvo"
                className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Quando executar */}
        <div className="space-y-2.5">
          <span className="block text-base font-semibold">Quando entra na sua rotina?</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setScheduleChoice('recurring_now')}
              className="min-h-[56px] px-4 py-3 rounded-2xl text-base font-semibold transition-all cursor-pointer"
              style={
                scheduleChoice === 'recurring_now'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }
                  : {
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-hairline)',
                    }
              }
            >
              Toda semana (Recorrente)
            </button>

            <button
              type="button"
              onClick={() => setScheduleChoice('only_this_week')}
              className="min-h-[56px] px-4 py-3 rounded-2xl text-base font-semibold transition-all cursor-pointer"
              style={
                scheduleChoice === 'only_this_week'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }
                  : {
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-hairline)',
                    }
              }
            >
              Só esta semana
            </button>

            <button
              type="button"
              onClick={() => setScheduleChoice('next_week')}
              className="min-h-[56px] px-4 py-3 rounded-2xl text-base font-semibold transition-all cursor-pointer"
              style={
                scheduleChoice === 'next_week'
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-foreground)',
                    }
                  : {
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-hairline)',
                    }
              }
            >
              Para a próxima semana
            </button>
          </div>

          {scheduleChoice === 'next_week' && (
            <label className="pt-2 flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={nextWeekRecurring}
                onChange={(e) => setNextWeekRecurring(e.target.checked)}
                className="w-5 h-5 accent-current"
              />
              <span className="text-base">
                Também repetir automaticamente toda semana depois que entrar
              </span>
            </label>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={!title.trim() || submitting}
            className="min-h-[58px] px-8 py-4 rounded-2xl text-lg font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-45 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-foreground)',
            }}
          >
            <Plus className="w-5 h-5" />
            <span>{submitting ? 'Salvando...' : 'Adicionar à lista'}</span>
          </button>

          {feedback && (
            <p className="text-base font-medium" style={{ color: 'var(--accent)' }}>
              {feedback}
            </p>
          )}
        </div>
      </form>

      {/* Configuração do Dia de Renovação */}
      <div
        className="rounded-3xl p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold">Dia de renovação automática</h2>
            <p className="text-base" style={{ color: 'var(--text-muted)' }}>
              Neste dia, tarefas recorrentes recomeçam zeradas e itens da próxima semana entram em
              Executar.
            </p>
          </div>
          <p className="text-sm font-medium shrink-0" style={{ color: 'var(--text-muted)' }}>
            Próxima: {nextRenewalText}
          </p>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
          {WEEKDAY_OPTIONS.map((day) => {
            const active = day.value === resetDayOfWeek;
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => onUpdateResetDay(day.value)}
                aria-label={`Renovar toda ${day.label}`}
                className="min-h-[52px] px-2 py-2 rounded-xl text-base font-semibold transition-all cursor-pointer whitespace-nowrap"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-foreground)',
                      }
                    : {
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-hairline)',
                      }
                }
              >
                {day.shortLabel}
              </button>
            );
          })}
        </div>

        <div
          className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Quer iniciar a nova semana antes do dia marcado?
          </p>
          {!confirmRollover ? (
            <button
              type="button"
              onClick={() => setConfirmRollover(true)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--bg-surface-subtle)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Virar semana agora</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmRollover}
                disabled={rollingOver}
                className="min-h-[48px] px-5 py-2.5 rounded-xl text-base font-semibold cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                {rollingOver ? 'Renovando...' : 'Confirmar virada'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmRollover(false)}
                className="min-h-[48px] px-4 py-2.5 rounded-xl text-base font-medium cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Listas gerenciáveis */}
      <div className="space-y-8">
        <ItemManagementGroup
          title="Recorrentes toda semana"
          emptyText="Nenhuma tarefa ou meta recorrente cadastrada ainda."
          items={recurringItems}
          editingId={editingId}
          editTitle={editTitle}
          editKind={editKind}
          editTarget={editTarget}
          editRecurring={editRecurring}
          editScope={editScope}
          onChangeEditTitle={setEditTitle}
          onChangeEditKind={setEditKind}
          onChangeEditTarget={setEditTarget}
          onChangeEditRecurring={setEditRecurring}
          onChangeEditScope={setEditScope}
          onStartEdit={startEdit}
          onCancelEdit={() => setEditingId(null)}
          onSaveEdit={saveEdit}
          onDeleteItem={onDeleteItem}
          onMoveToThisWeek={(item) => onUpdateItem(item, { scope: 'this_week' })}
        />

        <ItemManagementGroup
          title="Planejadas para a próxima semana"
          emptyText="Nada agendado para a próxima semana. Cadastre acima para entrar automaticamente na próxima virada."
          items={nextWeekOnlyItems}
          editingId={editingId}
          editTitle={editTitle}
          editKind={editKind}
          editTarget={editTarget}
          editRecurring={editRecurring}
          editScope={editScope}
          onChangeEditTitle={setEditTitle}
          onChangeEditKind={setEditKind}
          onChangeEditTarget={setEditTarget}
          onChangeEditRecurring={setEditRecurring}
          onChangeEditScope={setEditScope}
          onStartEdit={startEdit}
          onCancelEdit={() => setEditingId(null)}
          onSaveEdit={saveEdit}
          onDeleteItem={onDeleteItem}
          onMoveToThisWeek={(item) => onUpdateItem(item, { scope: 'this_week' })}
        />

        <ItemManagementGroup
          title="Avulsas desta semana"
          emptyText="Nenhuma tarefa avulsa somente para esta semana."
          items={thisWeekOneOffItems}
          editingId={editingId}
          editTitle={editTitle}
          editKind={editKind}
          editTarget={editTarget}
          editRecurring={editRecurring}
          editScope={editScope}
          onChangeEditTitle={setEditTitle}
          onChangeEditKind={setEditKind}
          onChangeEditTarget={setEditTarget}
          onChangeEditRecurring={setEditRecurring}
          onChangeEditScope={setEditScope}
          onStartEdit={startEdit}
          onCancelEdit={() => setEditingId(null)}
          onSaveEdit={saveEdit}
          onDeleteItem={onDeleteItem}
          onMoveToThisWeek={(item) => onUpdateItem(item, { scope: 'this_week' })}
        />
      </div>
    </section>
  );
}

interface ItemManagementGroupProps {
  title: string;
  emptyText: string;
  items: WeeklyItem[];
  editingId: string | null;
  editTitle: string;
  editKind: ItemKind;
  editTarget: number;
  editRecurring: boolean;
  editScope: ItemScope;
  onChangeEditTitle: (val: string) => void;
  onChangeEditKind: (val: ItemKind) => void;
  onChangeEditTarget: (val: number) => void;
  onChangeEditRecurring: (val: boolean) => void;
  onChangeEditScope: (val: ItemScope) => void;
  onStartEdit: (item: WeeklyItem) => void;
  onCancelEdit: () => void;
  onSaveEdit: (item: WeeklyItem) => void;
  onDeleteItem: (itemId: string) => void;
  onMoveToThisWeek: (item: WeeklyItem) => void;
}

function ItemManagementGroup({
  title,
  emptyText,
  items,
  editingId,
  editTitle,
  editKind,
  editTarget,
  editRecurring,
  editScope,
  onChangeEditTitle,
  onChangeEditKind,
  onChangeEditTarget,
  onChangeEditRecurring,
  onChangeEditScope,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDeleteItem,
  onMoveToThisWeek,
}: ItemManagementGroupProps) {
  return (
    <div className="space-y-3">
      <h3 className="font-display text-2xl font-semibold">
        {title} ({items.length})
      </h3>

      {items.length === 0 ? (
        <p
          className="rounded-2xl p-5 text-base"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            color: 'var(--text-muted)',
          }}
        >
          {emptyText}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            if (isEditing) {
              return (
                <div
                  key={item.id}
                  className="rounded-2xl p-5 space-y-4"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--accent)',
                  }}
                >
                  <input
                    type="text"
                    maxLength={160}
                    value={editTitle}
                    onChange={(e) => onChangeEditTitle(e.target.value)}
                    className="w-full min-h-[52px] px-4 py-3 rounded-xl text-lg font-medium"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onChangeEditKind('task')}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                      style={
                        editKind === 'task'
                          ? {
                              backgroundColor: 'var(--accent)',
                              color: 'var(--accent-foreground)',
                            }
                          : {
                              backgroundColor: 'var(--bg-canvas)',
                              border: '1px solid var(--border-hairline)',
                            }
                      }
                    >
                      Tarefa
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeEditKind('goal')}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                      style={
                        editKind === 'goal'
                          ? {
                              backgroundColor: 'var(--accent)',
                              color: 'var(--accent-foreground)',
                            }
                          : {
                              backgroundColor: 'var(--bg-canvas)',
                              border: '1px solid var(--border-hairline)',
                            }
                      }
                    >
                      Meta
                    </button>

                    {editKind === 'goal' && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Alvo:</span>
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={editTarget}
                          onChange={(e) =>
                            onChangeEditTarget(
                              Math.max(1, Math.min(1000, parseInt(e.target.value, 10) || 1)),
                            )
                          }
                          className="w-20 min-h-[44px] px-3 rounded-xl font-mono-tabular text-base font-semibold text-center"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            border: '1px solid var(--border-hairline)',
                          }}
                        />
                      </div>
                    )}

                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer ml-auto">
                      <input
                        type="checkbox"
                        checked={editRecurring}
                        onChange={(e) => onChangeEditRecurring(e.target.checked)}
                        className="w-4 h-4 accent-current"
                      />
                      <span>Recorrente</span>
                    </label>

                    <select
                      value={editScope}
                      onChange={(e) => onChangeEditScope(e.target.value as ItemScope)}
                      aria-label="Semana do item"
                      className="min-h-[44px] px-3 rounded-xl text-sm font-medium"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <option value="this_week">Esta semana</option>
                      <option value="next_week">Próxima semana</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSaveEdit(item)}
                      className="min-h-[48px] px-5 py-2.5 rounded-xl text-base font-semibold inline-flex items-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-foreground)',
                      }}
                    >
                      <Check className="w-4 h-4" />
                      <span>Salvar</span>
                    </button>
                    <button
                      type="button"
                      onClick={onCancelEdit}
                      className="min-h-[48px] px-5 py-2.5 rounded-xl text-base font-medium inline-flex items-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <X className="w-4 h-4" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-lg sm:text-xl font-semibold break-words">{item.title}</p>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    <span>
                      {item.kind === 'goal'
                        ? `Meta (${item.targetCount}x por semana)`
                        : 'Tarefa'}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {item.scope === 'next_week' ? 'Entra na próxima semana' : 'Ativa esta semana'}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {item.scope === 'next_week' && (
                    <button
                      type="button"
                      onClick={() => onMoveToThisWeek(item)}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: 'var(--bg-surface-subtle)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                      <span>Ativar agora</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onStartEdit(item)}
                    aria-label={`Editar ${item.title}`}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Editar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Excluir ${item.title}`}
                    className="min-w-[44px] min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
