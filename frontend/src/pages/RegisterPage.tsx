import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Check, Loader2, MapPin } from 'lucide-react';
import { AuthHeader, Footer, FormField, SocialLoginRow } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { ApiError, authApi, fetchAddressByCep, maskCep, maskCpf, maskPhone } from '../services/authApi';

/**
 * Etapa 1 do Cadastro (Figma: "Criação de conta")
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
    <div className="min-h-screen flex flex-col bg-[#F9F8FE]">
      <AuthHeader />

      <main className="auth-hero-bg flex-1 relative overflow-hidden">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-14 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
            <div className="lg:col-span-6 w-full max-w-[583px] mx-auto lg:mx-0 rounded-[4px] bg-white p-[30px] shadow-[0_8px_32px_rgba(31,31,31,0.06)]">
              <div className="space-y-3 mb-7">
                <h1 className="text-[22px] sm:text-[32px] font-bold leading-9 text-dark-gray tracking-tight">
                  Crie sua conta
                </h1>
                <p className="text-sm sm:text-base text-dark-gray-2">
                  Já possui uma conta? Entre{' '}
                  <Link
                    to="/login"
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

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <FormField
                  id="register-email"
                  label="Email"
                  type="email"
                  requiredMark
                  autoComplete="email"
                  placeholder="Insira seu email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-primary text-base font-bold text-light-gray-3 tracking-wide transition-colors hover:bg-tertiary disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                  {submitting ? 'Verificando...' : 'Criar Conta'}
                </button>
              </form>

              <div className="mt-7">
                <SocialLoginRow
                  onSelect={(provider) =>
                    setSocialNotice(
                      `O cadastro social com ${provider} será conectado após configurar as credenciais OAuth no back-end .NET.`
                    )
                  }
                />
              </div>
            </div>

            <div className="hidden lg:flex lg:col-span-6 items-center justify-center relative min-h-[440px] select-none pointer-events-none">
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

/**
 * Etapa 2 do Cadastro (Figma: "Criação de conta formulário")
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
          setCepNotice(`Endereço preenchido via ViaCEP (${addr.city} - ${addr.state}).`);
        } else {
          setCepNotice('CEP não encontrado. Preencha os campos manualmente.');
        }
      } catch {
        setCepNotice('Não foi possível consultar o ViaCEP agora. Preencha manualmente.');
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
    <div className="min-h-screen flex flex-col bg-[#F9F8FE]">
      <AuthHeader />

      <main className="flex-1 py-12 md:py-16">
        <div className="mx-auto max-w-[750px] px-6">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h1 className="text-[24px] sm:text-[32px] font-bold text-dark-gray">Criar Conta</h1>
            <Link to="/login" className="text-sm text-dark-gray-2 underline hover:text-primary">
              Já tenho conta
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Card 1: Informações Pessoais */}
            <section className="rounded-[4px] bg-white p-[30px] shadow-[0_4px_20px_rgba(31,31,31,0.04)]">
              <h2 className="text-sm font-bold text-dark-gray-2 pb-4 border-b border-light-gray-2 mb-6">
                Informações Pessoais
              </h2>
              <div className="space-y-5">
                <FormField
                  id="fullName"
                  label="Nome Completo"
                  requiredMark
                  placeholder="Insira seu nome"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  error={fieldErrors.fullName?.[0]}
                />
                <FormField
                  id="cpf"
                  label="CPF"
                  requiredMark
                  inputMode="numeric"
                  placeholder="Insira seu CPF"
                  value={form.cpf}
                  onChange={(e) => setField('cpf', maskCpf(e.target.value))}
                  error={fieldErrors.cpf?.[0]}
                />
                <FormField
                  id="email"
                  label="E-mail"
                  type="email"
                  requiredMark
                  placeholder="Insira seu email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  error={fieldErrors.email?.[0]}
                />
                <FormField
                  id="phone"
                  label="Celular"
                  requiredMark
                  inputMode="tel"
                  placeholder="Insira seu celular"
                  value={form.phone}
                  onChange={(e) => setField('phone', maskPhone(e.target.value))}
                  error={fieldErrors.phone?.[0]}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormField
                    id="password"
                    label="Senha"
                    type="password"
                    requiredMark
                    placeholder="Mínimo 6 caracteres"
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    error={fieldErrors.password?.[0]}
                  />
                  <FormField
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

            {/* Card 2: Informações de Entrega */}
            <section className="rounded-[4px] bg-white p-[30px] shadow-[0_4px_20px_rgba(31,31,31,0.04)]">
              <h2 className="text-sm font-bold text-dark-gray-2 pb-4 border-b border-light-gray-2 mb-6">
                Informações de Entrega
              </h2>
              <div className="space-y-5">
                <FormField
                  id="zipCode"
                  label="CEP"
                  requiredMark
                  inputMode="numeric"
                  placeholder="Insira seu CEP"
                  value={form.zipCode}
                  onChange={(e) => handleCepChange(e.target.value)}
                  error={fieldErrors.zipCode?.[0]}
                  hint={
                    cepLoading ? (
                      <span className="inline-flex items-center gap-1.5 text-primary">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Consultando ViaCEP...
                      </span>
                    ) : cepNotice ? (
                      <span className="inline-flex items-center gap-1.5 text-dark-gray-2">
                        <MapPin className="h-3.5 w-3.5 text-primary" /> {cepNotice}
                      </span>
                    ) : (
                      'Digite os 8 dígitos do CEP para preencher o endereço automaticamente.'
                    )
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-9">
                    <FormField
                      id="street"
                      label="Endereço"
                      requiredMark
                      placeholder="Insira seu endereço"
                      value={form.street}
                      onChange={(e) => setField('street', e.target.value)}
                      error={fieldErrors.street?.[0]}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <FormField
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

                <FormField
                  id="neighborhood"
                  label="Bairro"
                  requiredMark
                  placeholder="Insira seu bairro"
                  value={form.neighborhood}
                  onChange={(e) => setField('neighborhood', e.target.value)}
                  error={fieldErrors.neighborhood?.[0]}
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                  <div className="sm:col-span-9">
                    <FormField
                      id="city"
                      label="Cidade"
                      requiredMark
                      placeholder="Insira sua cidade"
                      value={form.city}
                      onChange={(e) => setField('city', e.target.value)}
                      error={fieldErrors.city?.[0]}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <FormField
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

                <FormField
                  id="complement"
                  label="Complemento"
                  placeholder="Insira complemento (opcional)"
                  value={form.complement}
                  onChange={(e) => setField('complement', e.target.value)}
                />
              </div>
            </section>

            {/* Opt-in Checkbox (Figma exact copy adapted for Verve Store) */}
            <label className="flex items-start gap-3 pt-2 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={form.marketingOptIn}
                onClick={() => setField('marketingOptIn', !form.marketingOptIn)}
                className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[2px] border transition-colors cursor-pointer ${
                  form.marketingOptIn
                    ? 'border-primary bg-primary text-white'
                    : 'border-light-gray bg-white'
                }`}
              >
                {form.marketingOptIn && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>
              <span className="text-sm font-medium leading-relaxed text-dark-gray-2">
                Quero receber por email ofertas e novidades das lojas da Verve Store. A frequência de envios pode variar
                de acordo com a interação do cliente.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-primary text-base font-bold text-light-gray-3 tracking-wide transition-colors hover:bg-tertiary disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
              {submitting ? 'Criando sua conta...' : 'Criar Conta'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
