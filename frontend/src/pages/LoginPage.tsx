import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { AuthCozyLayout, CozyField, CozySocialButtons } from '../components/Layout';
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
      setError('Preencha seu e-mail (ou CPF) e sua senha para continuar.');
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
    <AuthCozyLayout activeTab="login">
      <div className="space-y-7">
        <div className="space-y-2">
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-espresso leading-tight">
            Que bom ter você de volta
          </h1>
          <p className="text-sm text-taupe leading-relaxed">
            Entre na sua conta Verve para acompanhar pedidos, favoritos e lançamentos esportivos.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/8 px-4 py-3 text-xs font-medium leading-relaxed text-danger"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {socialNotice && (
          <div className="rounded-xl border border-sand-border bg-cream px-4 py-3 text-xs leading-relaxed text-taupe">
            {socialNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <CozyField
            id="login"
            label="E-mail ou CPF"
            requiredMark
            icon={<Mail className="h-4 w-4" />}
            autoComplete="username"
            placeholder="voce@exemplo.com"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
          />

          <CozyField
            id="password"
            label="Senha"
            type="password"
            requiredMark
            icon={<Lock className="h-4 w-4" />}
            autoComplete="current-password"
            placeholder="Sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            labelRight={
              <Link
                to="/esqueci-senha"
                className="text-xs font-semibold text-terracotta hover:text-terracotta-hover transition-colors"
              >
                Esqueci a senha
              </Link>
            }
          />

          <button
            type="submit"
            disabled={submitting}
            className="group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(30,77,59,0.5)] transition-all hover:bg-terracotta-hover hover:shadow-[0_12px_28px_-8px_rgba(30,77,59,0.6)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                Entrar na conta
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>

        <CozySocialButtons
          onSelect={(provider) =>
            setSocialNotice(
              `A integração OAuth com ${provider} será ativada assim que as chaves forem configuradas no .env.`
            )
          }
        />

        <p className="text-center text-xs text-taupe">
          Ainda não tem cadastro?{' '}
          <Link to="/cadastro" className="font-semibold text-terracotta hover:underline">
            Criar conta gratuita
          </Link>
        </p>
      </div>
    </AuthCozyLayout>
  );
}
