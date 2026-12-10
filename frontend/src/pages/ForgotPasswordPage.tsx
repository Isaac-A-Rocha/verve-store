import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthHeader, Footer, FormField } from '../components/Layout';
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
    <div className="min-h-screen flex flex-col bg-[#F9F8FE]">
      <AuthHeader />

      <main className="auth-hero-bg flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[583px] rounded-[4px] bg-white p-[30px] shadow-[0_8px_32px_rgba(31,31,31,0.06)]">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-dark-gray-2 hover:text-primary mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para o login
          </Link>

          <h1 className="text-[24px] sm:text-[32px] font-bold text-dark-gray mb-2">Recuperar senha</h1>

          {error && (
            <div
              role="alert"
              className="my-4 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-5 mt-4" noValidate>
              <p className="text-sm sm:text-base text-dark-gray-2">
                Informe o e-mail cadastrado na sua conta Verve Store para gerar um código de redefinição.
              </p>
              <FormField
                id="forgot-email"
                label="E-mail"
                type="email"
                requiredMark
                placeholder="Insira seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-primary text-base font-bold text-light-gray-3 hover:bg-tertiary disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                Enviar código
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-5 mt-4" noValidate>
              {message && (
                <div className="rounded-lg border border-secondary bg-[#F9F8FE] px-4 py-3 text-sm text-dark-gray-2">
                  {message}
                  {devToken && (
                    <div className="mt-2 text-xs text-primary break-all">
                      <strong>Código (ambiente dev):</strong> {devToken}
                    </div>
                  )}
                </div>
              )}

              <FormField
                id="reset-token"
                label="Código de redefinição"
                requiredMark
                placeholder="Cole o código recebido"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
              <FormField
                id="new-password"
                label="Nova senha"
                type="password"
                requiredMark
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <FormField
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
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-primary text-base font-bold text-light-gray-3 hover:bg-tertiary disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                Redefinir senha
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="mt-5 space-y-6">
              <div className="flex items-start gap-3 rounded-lg border border-success/40 bg-success/10 p-4 text-sm text-dark-gray">
                <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
              <Link
                to="/login"
                className="flex h-12 w-full items-center justify-center rounded-[8px] bg-primary text-base font-bold text-light-gray-3 hover:bg-tertiary"
              >
                Ir para o Login
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
