import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthSplitLayout, EditorialField } from '../components/Layout';
import { ApiError, authApi } from '../services/authApi';

export function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [devToken, setDevToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage(res.message);
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
        setToken(res.devResetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao solicitar redefinição.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        email: email.trim(),
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      setMessage(res.message);
      setStep('done');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao redefinir a senha.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      topAction={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar ao login
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-subtle">
            Segurança da conta
          </p>
          <h1 className="font-editorial text-4xl leading-[1.06] text-ink font-normal">
            Recuperar senha
          </h1>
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

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-5" noValidate>
            <p className="text-sm text-ink-muted leading-relaxed">
              Informe o e-mail vinculado à sua conta para receber um código de redefinição.
            </p>
            <EditorialField
              id="forgot-email"
              label="E-mail"
              type="email"
              requiredMark
              placeholder="nome@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-ink text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Enviar código
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-5" noValidate>
            {message && (
              <div className="border-l-2 border-ink bg-canvas px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
                {message}
                {devToken && (
                  <div className="mt-2 font-mono text-[11px] text-ink break-all">
                    Código (dev): {devToken}
                  </div>
                )}
              </div>
            )}

            <EditorialField
              id="reset-token"
              label="Código de redefinição"
              requiredMark
              placeholder="Cole o código recebido"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <EditorialField
              id="new-password"
              label="Nova senha"
              type="password"
              requiredMark
              placeholder="Mínimo 6 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <EditorialField
              id="confirm-new-password"
              label="Confirmar nova senha"
              type="password"
              requiredMark
              placeholder="Repita a nova senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-ink text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Redefinir senha
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-6">
            <div className="flex items-start gap-3 border-l-2 border-success bg-success/5 p-4 text-sm text-ink">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
            <Link
              to="/login"
              className="flex h-12 w-full items-center justify-center rounded-[2px] bg-ink text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#2A2A2A]"
            >
              Voltar para o login
            </Link>
          </div>
        )}
      </div>
    </AuthSplitLayout>
  );
}
