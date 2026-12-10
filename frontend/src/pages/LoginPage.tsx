import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { AuthHeader, Footer, FormField, SocialLoginRow } from '../components/Layout';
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
      setError('Preencha seu login (e-mail ou CPF) e sua senha.');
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

  const fillDemoAccount = () => {
    setLoginInput('cliente@vervestore.com.br');
    setPassword('Verve@123');
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8FE]">
      <AuthHeader />

      <main className="auth-hero-bg flex-1 relative overflow-hidden">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-14 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
            {/* Login Card — Figma exact 583px / 30px padding / 4px radius */}
            <div className="lg:col-span-6 w-full max-w-[583px] mx-auto lg:mx-0 rounded-[4px] bg-white p-[30px] shadow-[0_8px_32px_rgba(31,31,31,0.06)]">
              <div className="space-y-3 mb-7">
                <h1 className="text-[22px] sm:text-[32px] font-bold leading-9 text-dark-gray tracking-tight">
                  Acesse sua conta
                </h1>
                <p className="text-sm sm:text-base text-dark-gray-2">
                  Novo cliente? Então registre-se{' '}
                  <Link
                    to="/cadastro"
                    className="underline decoration-dark-gray-2/70 underline-offset-4 hover:text-primary hover:decoration-primary transition-colors font-medium"
                  >
                    aqui
                  </Link>
                  .
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {socialNotice && (
                <div className="mb-5 rounded-lg border border-secondary bg-[#F9F8FE] px-4 py-3 text-sm text-dark-gray-2">
                  {socialNotice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <FormField
                  id="login"
                  label="Login"
                  requiredMark
                  autoComplete="username"
                  placeholder="Insira seu login ou email"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                />

                <FormField
                  id="password"
                  label="Senha"
                  type="password"
                  requiredMark
                  autoComplete="current-password"
                  placeholder="Insira sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <div className="pt-1">
                  <Link
                    to="/esqueci-senha"
                    className="text-sm font-medium text-dark-gray-2 underline underline-offset-4 hover:text-primary transition-colors"
                  >
                    Esqueci minha senha
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-primary text-base font-bold text-light-gray-3 tracking-wide transition-colors hover:bg-tertiary disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                  {submitting ? 'Acessando...' : 'Acessar Conta'}
                </button>
              </form>

              <div className="mt-7">
                <SocialLoginRow
                  onSelect={(provider) =>
                    setSocialNotice(
                      `O login social com ${provider} será conectado após configurar as credenciais OAuth no back-end .NET.`
                    )
                  }
                />
              </div>

              {/* Demo account helper */}
              <div className="mt-6 pt-5 border-t border-light-gray-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-dark-gray-3">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Conta demo: <strong className="text-dark-gray-2">cliente@vervestore.com.br</strong> /{' '}
                  <strong className="text-dark-gray-2">Verve@123</strong>
                </span>
                <button
                  type="button"
                  onClick={fillDemoAccount}
                  className="font-semibold text-primary hover:text-tertiary underline underline-offset-2 cursor-pointer"
                >
                  Preencher
                </button>
              </div>
            </div>

            {/* Right-side Figma Hero Composition (Desktop) */}
            <div className="hidden lg:flex lg:col-span-6 items-center justify-center relative min-h-[480px] select-none pointer-events-none">
              <div className="absolute h-80 w-80 rounded-full bg-white/45 blur-3xl" />
              <div className="relative flex items-center justify-center">
                <img
                  src="/images/login-hero-1.png"
                  alt="Coleção Verve Store"
                  className="w-[300px] xl:w-[340px] -rotate-12 -translate-y-8 drop-shadow-[0_28px_35px_rgba(31,31,31,0.22)] object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <img
                  src="/images/login-hero-2.png"
                  alt="Estilo Verve Store"
                  className="w-[260px] xl:w-[300px] rotate-12 translate-y-16 -ml-14 drop-shadow-[0_28px_35px_rgba(31,31,31,0.22)] object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
