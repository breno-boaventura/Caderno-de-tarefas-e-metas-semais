import { Check, Palette, RefreshCw } from 'lucide-react';

interface AuthScreenProps {
  onSignIn: () => void;
  loading: boolean;
  error: string | null;
}

export function AuthScreen({ onSignIn, loading, error }: AuthScreenProps) {
  return (
    <div
      className="min-h-screen flex flex-col justify-between px-6 py-10 sm:px-10"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between">
        <span className="font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0">
          Caderno Semanal
        </span>
      </header>

      <main className="max-w-4xl w-full mx-auto my-auto py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.12] tracking-tight text-balance">
            Suas tarefas e metas da semana, com clareza e foco.
          </h1>
          <p
            className="text-lg sm:text-xl leading-relaxed max-w-xl"
            style={{ color: 'var(--text-muted)' }}
          >
            Abra e veja somente o que precisa executar esta semana. Programe tarefas que se
            renovam sozinhas no domingo ou no dia que escolher, e personalize as cores de fundo e
            texto como preferir.
          </p>

          <div className="pt-2 space-y-3 max-w-sm">
            <button
              type="button"
              onClick={onSignIn}
              disabled={loading}
              className="w-full min-h-[58px] px-7 py-4 rounded-2xl text-lg font-semibold flex items-center justify-center gap-3 transition-transform active:scale-[0.99] hover:opacity-95 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-foreground)',
              }}
            >
              <span>{loading ? 'Conectando...' : 'Entrar com Google'}</span>
            </button>

            {error && (
              <p className="text-sm font-medium text-red-700" role="alert">
                {error}
              </p>
            )}

            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Sincroniza automaticamente entre computador e celular.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div
            className="rounded-2xl p-6 space-y-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-foreground)',
                }}
              >
                <Check className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-semibold">Leitura ampla e botões grandes</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Check direto para tarefas e contador com botões para metas
                </p>
              </div>
            </div>

            <div
              className="pt-4 flex items-center gap-4"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-semibold">Renovação automática semanal</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Escolha domingo ou qualquer dia para reiniciar sua rotina
                </p>
              </div>
            </div>

            <div
              className="pt-4 flex items-center gap-4"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <Palette className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-semibold">Cores do seu jeito</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Altere fundo, cor do texto das tarefas e destaque
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-4xl w-full mx-auto text-sm" style={{ color: 'var(--text-muted)' }}>
        Caderno Semanal · Planejamento claro para sua rotina
      </footer>
    </div>
  );
}
