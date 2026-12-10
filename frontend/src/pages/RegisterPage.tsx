import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, Mail, MapPin } from 'lucide-react';
import { AuthCozyLayout, CozyField, CozySocialButtons, ThemeToggleButton, VerveBrand } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, authApi, fetchAddressByCep, maskCep, maskCpf, maskPhone } from '../services/authApi';

/**
 * Etapa 1 do Cadastro: E-mail inicial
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
    <AuthCozyLayout
      activeTab="register"
      headline="Equipe sua rotina com estilo e performance."
      caption="Crie sua conta para salvar favoritos, acompanhar entregas e receber drops esportivos em primeira mão."
    >
      <div className="space-y-7">
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
            Passo 1 de 2
          </span>
          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] text-espresso leading-tight">
            Crie sua conta
          </h1>
          <p className="text-sm text-taupe leading-relaxed">
            Informe seu melhor e-mail para começar seu cadastro na Verve Store.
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
            id="register-email"
            label="E-mail"
            type="email"
            requiredMark
            icon={<Mail className="h-4 w-4" />}
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="group mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(30,77,59,0.5)] transition-all hover:bg-terracotta-hover disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verificando...
              </>
            ) : (
              <>
                Continuar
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
          Já possui uma conta?{' '}
          <Link to="/login" className="font-semibold text-terracotta hover:underline">
            Entrar agora
          </Link>
        </p>
      </div>
    </AuthCozyLayout>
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
    <div className="min-h-screen flex flex-col bg-cream">
      <header className="w-full bg-surface/90 backdrop-blur-md border-b border-sand-border">
        <div className="mx-auto flex h-[72px] max-w-[920px] items-center justify-between px-6">
          <VerveBrand />
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span className="rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta whitespace-nowrap">
              <span className="sm:hidden">Passo 2/2</span>
              <span className="hidden sm:inline">Passo 2 de 2 · Dados e Entrega</span>
            </span>
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-[740px] px-6 animate-soft-up">
          <Link
            to="/cadastro"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-taupe hover:text-espresso transition-colors mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </Link>

          <div className="mb-7 space-y-1.5">
            <h1 className="text-3xl font-bold tracking-[-0.02em] text-espresso">Quase lá!</h1>
            <p className="text-sm text-taupe">
              Complete seus dados pessoais e endereço para concluir sua conta na Verve Store.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/8 px-4 py-3 text-xs font-medium text-danger"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <section className="rounded-3xl border border-sand-border bg-surface p-6 sm:p-8 shadow-[0_12px_36px_-20px_rgba(61,44,32,0.1)]">
              <h2 className="text-base font-bold text-espresso pb-4 border-b border-sand-border mb-6">
                Informações Pessoais
              </h2>
              <div className="space-y-5">
                <CozyField
                  id="fullName"
                  label="Nome Completo"
                  requiredMark
                  placeholder="Seu nome completo"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  error={fieldErrors.fullName?.[0]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <CozyField
                    id="cpf"
                    label="CPF"
                    requiredMark
                    inputMode="numeric"
                    placeholder="000.000.000-00"
                    value={form.cpf}
                    onChange={(e) => setField('cpf', maskCpf(e.target.value))}
                    error={fieldErrors.cpf?.[0]}
                  />
                  <CozyField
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

                <CozyField
                  id="email"
                  label="E-mail"
                  type="email"
                  requiredMark
                  placeholder="voce@exemplo.com"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  error={fieldErrors.email?.[0]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <CozyField
                    id="password"
                    label="Senha"
                    type="password"
                    requiredMark
                    placeholder="Mínimo 6 caracteres"
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    error={fieldErrors.password?.[0]}
                  />
                  <CozyField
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

            <section className="rounded-3xl border border-sand-border bg-surface p-6 sm:p-8 shadow-[0_12px_36px_-20px_rgba(61,44,32,0.1)]">
              <h2 className="text-base font-bold text-espresso pb-4 border-b border-sand-border mb-6">
                Endereço de Entrega
              </h2>
              <div className="space-y-5">
                <CozyField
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
                      <span className="inline-flex items-center gap-1.5 text-terracotta">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Consultando CEP...
                      </span>
                    ) : cepNotice ? (
                      <span className="inline-flex items-center gap-1.5 text-taupe">
                        <MapPin className="h-3.5 w-3.5 text-terracotta" /> {cepNotice}
                      </span>
                    ) : (
                      'Digite os 8 dígitos do CEP para preencher automaticamente.'
                    )
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-9">
                    <CozyField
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
                    <CozyField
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
                    <CozyField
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
                    <CozyField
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
                    <CozyField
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

                <CozyField
                  id="complement"
                  label="Complemento"
                  placeholder="Apartamento, bloco, referência (opcional)"
                  value={form.complement}
                  onChange={(e) => setField('complement', e.target.value)}
                />
              </div>
            </section>

            <label className="flex items-start gap-3 px-1 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={form.marketingOptIn}
                onClick={() => setField('marketingOptIn', !form.marketingOptIn)}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                  form.marketingOptIn
                    ? 'border-terracotta bg-terracotta text-white'
                    : 'border-taupe-light bg-surface'
                }`}
              >
                {form.marketingOptIn && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
              </button>
              <span className="text-xs leading-relaxed text-taupe">
                Quero receber novidades, lançamentos e ofertas especiais da Verve Store por e-mail.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-terracotta text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(30,77,59,0.5)] transition-all hover:bg-terracotta-hover disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Criando sua conta...' : 'Concluir cadastro'}
            </button>
          </form>
        </div>
      </main>

      <footer className="border-t border-sand-border bg-surface py-5">
        <div className="mx-auto flex max-w-[740px] items-center justify-between px-6 text-xs text-taupe-light">
          <span>© 2026 Verve Store</span>
          <span>Privacidade · Termos</span>
        </div>
      </footer>
    </div>
  );
}
