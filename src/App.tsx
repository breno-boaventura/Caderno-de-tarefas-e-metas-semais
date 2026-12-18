import { useState } from 'react';
import { CalendarPlus, CheckSquare, LogOut, Palette } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExecuteView } from './components/ExecuteView';
import { PlanView } from './components/PlanView';
import { ThemeView } from './components/ThemeView';
import { usePlannerData } from './hooks/usePlannerData';
import { DEFAULT_THEME } from './lib/theme';
import { AppTab } from './types';

function PlannerApp() {
  const [activeTab, setActiveTab] = useState<AppTab>('execute');
  const {
    authReady,
    user,
    authError,
    authLoading,
    profile,
    profileLoaded,
    items,
    itemsLoaded,
    rolloverNotice,
    dismissRolloverNotice,
    signInWithGoogle,
    signOutUser,
    toggleTask,
    stepGoal,
    createItem,
    updateItemDetails,
    deleteItem,
    updateResetDay,
    updateTheme,
    triggerManualRollover,
  } = usePlannerData();

  if (!authReady) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          color: 'var(--text-primary)',
        }}
      >
        <p className="font-display text-xl">Carregando seu caderno...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onSignIn={signInWithGoogle}
        loading={authLoading}
        error={authError}
      />
    );
  }

  const currentTheme = profile?.theme ?? DEFAULT_THEME;
  const resetDayOfWeek = profile?.resetDayOfWeek ?? 0;
  const isDataLoading = !profileLoaded || !itemsLoaded;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Top Bar: 3-zone contract */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('execute')}
            className="font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            Caderno Semanal
          </button>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-base font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('execute')}
              className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity"
              style={{
                color: activeTab === 'execute' ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom:
                  activeTab === 'execute' ? '2px solid var(--accent)' : '2px solid transparent',
              }}
            >
              Esta Semana
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('plan')}
              className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity"
              style={{
                color: activeTab === 'plan' ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom:
                  activeTab === 'plan' ? '2px solid var(--accent)' : '2px solid transparent',
              }}
            >
              Planejar e Recorrentes
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('theme')}
              className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-opacity"
              style={{
                color: activeTab === 'theme' ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom:
                  activeTab === 'theme' ? '2px solid var(--accent)' : '2px solid transparent',
              }}
            >
              Cores
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={signOutUser}
              className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pt-8 pb-32">
        {activeTab === 'execute' && (
          <div className="space-y-10">
            <ExecuteView
              items={items}
              loading={isDataLoading}
              resetDayOfWeek={resetDayOfWeek}
              rolloverNotice={rolloverNotice}
              onDismissNotice={dismissRolloverNotice}
              onToggleTask={toggleTask}
              onStepGoal={stepGoal}
              onGoToPlan={() => setActiveTab('plan')}
            />

            {/* Botões claros embaixo da lista para acesso rápido em telas maiores */}
            <div
              className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <button
                type="button"
                onClick={() => setActiveTab('plan')}
                className="min-h-[60px] px-6 py-4 rounded-2xl text-base sm:text-lg font-semibold flex items-center justify-center gap-3 transition-transform active:scale-[0.99] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <CalendarPlus className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <span>Cadastrar recorrentes e próxima semana</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('theme')}
                className="min-h-[60px] px-6 py-4 rounded-2xl text-base sm:text-lg font-semibold flex items-center justify-center gap-3 transition-transform active:scale-[0.99] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <Palette className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <span>Escolher paleta de cores</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'plan' && (
          <PlanView
            items={items}
            resetDayOfWeek={resetDayOfWeek}
            onUpdateResetDay={updateResetDay}
            onCreateItem={createItem}
            onUpdateItem={updateItemDetails}
            onDeleteItem={deleteItem}
            onManualRollover={triggerManualRollover}
            onGoToExecute={() => setActiveTab('execute')}
          />
        )}

        {activeTab === 'theme' && (
          <ThemeView theme={currentTheme} onChangeTheme={updateTheme} />
        )}
      </main>

      {/* Barra inferior fixa para polegar no celular */}
      <nav
        aria-label="Abas inferiores"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
          borderTop: '1px solid var(--border-hairline)',
        }}
      >
        <div className="grid grid-cols-3 h-16 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab('execute')}
            className="flex flex-col items-center justify-center gap-1 text-xs font-semibold cursor-pointer whitespace-nowrap"
            style={{
              color: activeTab === 'execute' ? 'var(--accent)' : 'var(--text-muted)',
            }}
          >
            <CheckSquare className="w-5 h-5" />
            <span>Executar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('plan')}
            className="flex flex-col items-center justify-center gap-1 text-xs font-semibold cursor-pointer whitespace-nowrap"
            style={{
              color: activeTab === 'plan' ? 'var(--accent)' : 'var(--text-muted)',
            }}
          >
            <CalendarPlus className="w-5 h-5" />
            <span>Planejar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('theme')}
            className="flex flex-col items-center justify-center gap-1 text-xs font-semibold cursor-pointer whitespace-nowrap"
            style={{
              color: activeTab === 'theme' ? 'var(--accent)' : 'var(--text-muted)',
            }}
          >
            <Palette className="w-5 h-5" />
            <span>Cores</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlannerApp />
    </ErrorBoundary>
  );
}
