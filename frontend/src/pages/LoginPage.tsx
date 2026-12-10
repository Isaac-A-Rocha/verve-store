import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { AuthSplitLayout, EditorialField, EditorialSocialButtons } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../services/authApi';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/minha-conta';

  const [loginInput, setLoginInput] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSocialNotice(null);

    if (!loginInput.trim() || !password) {
      setError('Preencha seu e-mail (ou CPF) e sua senha para entrar.');
      return;
    }

    setSubmitting(true);
    try {
      await login(loginInput.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível acessar sua conta.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      topAction={
        <Link
          to="/cadastro"
          className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-ink transition-colors"
        >
          Criar conta
        </Link>
      }
    >
      <div className="space-y-8">
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-subtle">
            Bem-vindo de volta
          </p>
          <h1 className="font-editorial text-4xl sm:text-[42px] leading-[1.06] text-ink font-normal">
            Acesse sua conta
          </h1>
          <p className="text-sm text-ink-muted pt-0.5">
            Novo na Verve?{' '}
            <Link
              to="/cadastro"
              className="text-ink font-medium underline underline-offset-4 decoration-ink/40 hover:decoration-ink transition-colors"
            >
              Crie sua conta
            </Link>
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-l-2 border-danger bg-danger/5 px-3.5 py-3 text-xs leading-relaxed text-danger"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {socialNotice && (
          <div className="border-l-2 border-ink bg-canvas px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
            {socialNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <EditorialField
            id="login"
            label="E-mail ou CPF"
            requiredMark
            autoComplete="username"
            placeholder="nome@exemplo.com"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
          />

          <EditorialField
            id="password"
            label="Senha"
            type="password"
            requiredMark
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            labelRight={
              <Link
                to="/esqueci-senha"
                className="text-[11px] font-medium text-ink-muted underline underline-offset-4 hover:text-ink transition-colors"
              >
                Esqueceu a senha?
              </Link>
            }
          />

          <button
            type="submit"
            disabled={submitting}
            className="group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-ink text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                Entrar
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>

        <EditorialSocialButtons
          onSelect={(provider) =>
            setSocialNotice(
              `A integração OAuth com ${provider} será ativada assim que as chaves do provedor forem configuradas.`
            )
          }
        />
      </div>
    </AuthSplitLayout>
  );
}
