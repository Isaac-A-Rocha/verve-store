import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, MapPin } from 'lucide-react';
import {
  AuthSplitLayout,
  EditorialField,
  EditorialSocialButtons,
  VerveWordmark,
} from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, authApi, fetchAddressByCep, maskCep, maskCpf, maskPhone } from '../services/authApi';

/**
 * Etapa 1 do Cadastro: E-mail inicial (Split-Screen Editorial)
 */
export function RegisterEmailPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSocialNotice(null);

    if (!email.trim()) {
      setError('Informe seu endereço de e-mail.');
      return;
    }

    setSubmitting(true);
    try {
      const check = await authApi.checkEmail(email.trim());
      if (!check.available) {
        setError(check.message);
        return;
      }
      navigate('/cadastro/formulario', { state: { email: check.email } });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao validar o e-mail.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      campaignTag="CLUBE VERVE · ACESSO ANTECIPADO"
      campaignHeadline="Drops limitados e curadoria direta no seu perfil."
      campaignSubtext="Salve seus endereços, acompanhe pedidos em tempo real e receba acesso antecipado às novas coleções."
      topAction={
        <Link
          to="/login"
          className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted hover:text-ink transition-colors"
        >
          Já tenho conta
        </Link>
      }
    >
      <div className="space-y-8">
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-subtle">
            Passo 01 de 02
          </p>
          <h1 className="font-editorial text-4xl sm:text-[42px] leading-[1.06] text-ink font-normal">
            Crie sua conta
          </h1>
          <p className="text-sm text-ink-muted pt-0.5">
            Já possui cadastro?{' '}
            <Link
              to="/login"
              className="text-ink font-medium underline underline-offset-4 decoration-ink/40 hover:decoration-ink transition-colors"
            >
              Entrar agora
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
            id="register-email"
            label="E-mail"
            type="email"
            requiredMark
            autoComplete="email"
            placeholder="nome@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-ink text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verificando...
              </>
            ) : (
              <>
                Continuar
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

/**
 * Etapa 2 do Cadastro: Dados Pessoais + Entrega (ViaCEP)
 */
export function RegisterFormPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialEmail = (location.state as { email?: string } | null)?.email ?? '';

  const [form, setForm] = useState({
    fullName: '',
    cpf: '',
    email: initialEmail,
    phone: '',
    password: '',
    confirmPassword: '',
    zipCode: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    marketingOptIn: true,
  });

  const [cepLoading, setCepLoading] = useState(false);
  const [cepNotice, setCepNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const setField = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleCepChange = async (rawValue: string) => {
    const masked = maskCep(rawValue);
    setField('zipCode', masked);
    setCepNotice(null);

    const digits = masked.replace(/\D/g, '');
    if (digits.length === 8) {
      setCepLoading(true);
      try {
        const addr = await fetchAddressByCep(digits);
        if (addr) {
          setForm((prev) => ({
            ...prev,
            zipCode: masked,
            street: addr.street || prev.street,
            neighborhood: addr.neighborhood || prev.neighborhood,
            city: addr.city || prev.city,
            state: addr.state || prev.state,
          }));
          setCepNotice(`${addr.city} — ${addr.state} preenchido automaticamente.`);
        } else {
          setCepNotice('CEP não localizado. Preencha o endereço manualmente.');
        }
      } catch {
        setCepNotice('Não foi possível consultar o CEP agora. Preencha manualmente.');
      } finally {
        setCepLoading(false);
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      await register(form);
      navigate('/minha-conta', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError('Erro ao finalizar o cadastro.');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      {/* Minimal editorial top bar */}
      <header className="w-full bg-surface border-b border-line">
        <div className="mx-auto flex h-16 max-w-[920px] items-center justify-between px-6">
          <VerveWordmark />
          <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
            <span className="hidden sm:inline">01 E-mail</span>
            <span className="hidden sm:inline text-line">/</span>
            <span className="text-ink font-semibold">02 Dados &amp; Entrega</span>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-[740px] px-6 animate-fade-up">
          <Link
            to="/cadastro"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted hover:text-ink transition-colors mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </Link>

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-editorial text-4xl text-ink font-normal">Complete seu perfil</h1>
              <p className="text-sm text-ink-muted">
                Seus dados ficam salvos para agilizar futuras compras e entregas.
              </p>
            </div>
            <Link
              to="/login"
              className="text-xs font-medium uppercase tracking-[0.12em] text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Já tenho conta
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 border-l-2 border-danger bg-danger/5 px-4 py-3 text-xs leading-relaxed text-danger"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Informações Pessoais */}
            <section className="rounded-[2px] border border-line bg-surface p-6 sm:p-8">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink pb-4 border-b border-line mb-6">
                Informações Pessoais
              </h2>
              <div className="space-y-5">
                <EditorialField
                  id="fullName"
                  label="Nome Completo"
                  requiredMark
                  placeholder="Como aparece no documento"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  error={fieldErrors.fullName?.[0]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <EditorialField
                    id="cpf"
                    label="CPF"
                    requiredMark
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    value={form.cpf}
                    onChange={(e) => setField('cpf', maskCpf(e.target.value))}
                    error={fieldErrors.cpf?.[0]}
                  />
                  <EditorialField
                    id="phone"
                    label="Celular"
                    requiredMark
                    inputMode="tel"
                    placeholder="(00) 00000-0000"
                    value={form.phone}
                    onChange={(e) => setField('phone', maskPhone(e.target.value))}
                    error={fieldErrors.phone?.[0]}
                  />
                </div>

                <EditorialField
                  id="email"
                  label="E-mail"
                  type="email"
                  requiredMark
                  placeholder="nome@exemplo.com"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  error={fieldErrors.email?.[0]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <EditorialField
                    id="password"
                    label="Senha"
                    type="password"
                    requiredMark
                    placeholder="Mínimo 6 caracteres"
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    error={fieldErrors.password?.[0]}
                  />
                  <EditorialField
                    id="confirmPassword"
                    label="Confirmar Senha"
                    type="password"
                    requiredMark
                    placeholder="Repita sua senha"
                    value={form.confirmPassword}
                    onChange={(e) => setField('confirmPassword', e.target.value)}
                    error={fieldErrors.confirmPassword?.[0]}
                  />
                </div>
              </div>
            </section>

            {/* Endereço de Entrega */}
            <section className="rounded-[2px] border border-line bg-surface p-6 sm:p-8">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink pb-4 border-b border-line mb-6">
                Endereço de Entrega
              </h2>
              <div className="space-y-5">
                <EditorialField
                  id="zipCode"
                  label="CEP"
                  requiredMark
                  inputMode="numeric"
                  placeholder="00000-000"
                  value={form.zipCode}
                  onChange={(e) => handleCepChange(e.target.value)}
                  error={fieldErrors.zipCode?.[0]}
                  hint={
                    cepLoading ? (
                      <span className="inline-flex items-center gap-1.5 text-ink">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Buscando endereço...
                      </span>
                    ) : cepNotice ? (
                      <span className="inline-flex items-center gap-1.5 text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 text-ink" /> {cepNotice}
                      </span>
                    ) : (
                      'Digite os 8 números do CEP para preenchimento automático.'
                    )
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-9">
                    <EditorialField
                      id="street"
                      label="Endereço"
                      requiredMark
                      placeholder="Rua, Avenida..."
                      value={form.street}
                      onChange={(e) => setField('street', e.target.value)}
                      error={fieldErrors.street?.[0]}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <EditorialField
                      id="number"
                      label="Número"
                      requiredMark
                      placeholder="Nº"
                      value={form.number}
                      onChange={(e) => setField('number', e.target.value)}
                      error={fieldErrors.number?.[0]}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-5">
                    <EditorialField
                      id="neighborhood"
                      label="Bairro"
                      requiredMark
                      placeholder="Seu bairro"
                      value={form.neighborhood}
                      onChange={(e) => setField('neighborhood', e.target.value)}
                      error={fieldErrors.neighborhood?.[0]}
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <EditorialField
                      id="city"
                      label="Cidade"
                      requiredMark
                      placeholder="Sua cidade"
                      value={form.city}
                      onChange={(e) => setField('city', e.target.value)}
                      error={fieldErrors.city?.[0]}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <EditorialField
                      id="state"
                      label="UF"
                      requiredMark
                      maxLength={2}
                      placeholder="CE"
                      value={form.state}
                      onChange={(e) => setField('state', e.target.value.toUpperCase())}
                      error={fieldErrors.state?.[0]}
                    />
                  </div>
                </div>

                <EditorialField
                  id="complement"
                  label="Complemento"
                  placeholder="Apartamento, bloco, referência (opcional)"
                  value={form.complement}
                  onChange={(e) => setField('complement', e.target.value)}
                />
              </div>
            </section>

            {/* Opt-in LGPD */}
            <label className="flex items-start gap-3 pt-1 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={form.marketingOptIn}
                onClick={() => setField('marketingOptIn', !form.marketingOptIn)}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border transition-colors cursor-pointer ${
                  form.marketingOptIn
                    ? 'border-ink bg-ink text-white'
                    : 'border-ink-subtle bg-surface'
                }`}
              >
                {form.marketingOptIn && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
              </button>
              <span className="text-xs leading-relaxed text-ink-muted">
                Quero receber por e-mail novidades, lançamentos e ofertas exclusivas da Verve Store. Você pode alterar
                essa preferência a qualquer momento.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-ink text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Criando conta...' : 'Finalizar Cadastro'}
            </button>
          </form>
        </div>
      </main>

      <footer className="border-t border-line bg-surface py-5">
        <div className="mx-auto flex max-w-[740px] items-center justify-between px-6 text-[11px] tracking-wide text-ink-subtle">
          <span>© 2026 VERVE STORE</span>
          <span>Privacidade · Termos</span>
        </div>
      </footer>
    </div>
  );
}
