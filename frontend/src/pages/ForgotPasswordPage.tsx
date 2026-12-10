import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { AuthCozyLayout, CozyField } from '../components/Layout';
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
    <AuthCozyLayout>
      <div className="space-y-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-taupe hover:text-espresso transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o login
        </Link>

        <div className="space-y-2">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-espresso">Recuperar senha</h1>
          <p className="text-sm text-taupe">
            Vamos ajudar você a recuperar o acesso à sua conta rapidamente.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/8 px-4 py-3 text-xs font-medium text-danger"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4" noValidate>
            <CozyField
              id="forgot-email"
              label="E-mail cadastrado"
              type="email"
              requiredMark
              icon={<Mail className="h-4 w-4" />}
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(180,95,62,0.55)] hover:bg-terracotta-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Enviar código
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4" noValidate>
            {message && (
              <div className="rounded-xl border border-sand-border bg-cream px-4 py-3 text-xs leading-relaxed text-taupe">
                {message}
                {devToken && (
                  <div className="mt-2 font-mono text-[11px] text-espresso break-all">
                    Código (dev): {devToken}
                  </div>
                )}
              </div>
            )}

            <CozyField
              id="reset-token"
              label="Código de redefinição"
              requiredMark
              placeholder="Cole o código recebido"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <CozyField
              id="new-password"
              label="Nova senha"
              type="password"
              requiredMark
              placeholder="Mínimo 6 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <CozyField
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
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(180,95,62,0.55)] hover:bg-terracotta-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Redefinir senha
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success/8 p-4 text-sm text-espresso">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
              <span>{message}</span>
            </div>
            <Link
              to="/login"
              className="flex h-12 w-full items-center justify-center rounded-xl bg-terracotta text-sm font-semibold text-white hover:bg-terracotta-hover"
            >
              Ir para o login
            </Link>
          </div>
        )}
      </div>
    </AuthCozyLayout>
  );
}
