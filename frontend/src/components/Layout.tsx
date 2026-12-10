import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, LogOut, Sparkles, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function VerveBrand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 select-none transition-opacity hover:opacity-85 ${
        light ? 'text-white' : 'text-espresso'
      }`}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold tracking-tight ${
          light
            ? 'bg-white/20 backdrop-blur-md text-white border border-white/25'
            : 'bg-terracotta text-white shadow-[0_6px_16px_-4px_rgba(180,95,62,0.45)]'
        }`}
      >
        v.
      </span>
      <div className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-[-0.02em]">verve</span>
        <span
          className={`text-[10px] font-medium tracking-[0.16em] uppercase mt-0.5 ${
            light ? 'text-white/80' : 'text-taupe-light'
          }`}
        >
          store
        </span>
      </div>
    </Link>
  );
}

interface AuthCozyLayoutProps {
  children: ReactNode;
  activeTab?: 'login' | 'register';
  headline?: string;
  caption?: string;
}

export function AuthCozyLayout({
  children,
  activeTab,
  headline = 'Peças leves, toque macio e estilo para viver bem todos os dias.',
  caption = 'Vestuário essencial e calçados pensados com conforto real.',
}: AuthCozyLayoutProps) {
  return (
    <div className="min-h-screen w-full bg-cream p-3 sm:p-5 lg:p-6 flex items-stretch justify-center">
      <div className="w-full max-w-[1360px] grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left Framed Cozy Photo Panel */}
        <aside className="relative lg:col-span-6 xl:col-span-6 rounded-[24px] lg:rounded-[28px] overflow-hidden bg-[#DDD2C5] min-h-[210px] sm:min-h-[250px] lg:min-h-full shadow-[0_20px_50px_-20px_rgba(61,44,32,0.18)]">
          <img
            src="/images/campaign-cozy.jpg"
            alt="Verve Store — Moda confortável e contemporânea"
            className="absolute inset-0 h-full w-full object-cover object-[center_22%]"
          />
          {/* Warm soft scrim (not harsh black) */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#2B2018]/35 via-transparent to-[#2B2018]/75" />

          <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 xl:p-10">
            <div className="flex items-center justify-between">
              <VerveBrand light />
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs font-medium text-white">
                <Sparkles className="h-3.5 w-3.5" />
                Nova Coleção
              </span>
            </div>

            <div className="hidden lg:block max-w-md space-y-4">
              <h2 className="text-3xl xl:text-[34px] font-semibold leading-[1.18] tracking-[-0.02em] text-white">
                {headline}
              </h2>
              <p className="text-sm leading-relaxed text-white/85">{caption}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {['Algodão Premium', 'Troca Fácil', 'Entrega Rápida'].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full bg-white/18 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-medium text-white/95"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Cozy Surface Form Panel */}
        <main className="lg:col-span-6 xl:col-span-6 rounded-[24px] lg:rounded-[28px] bg-surface border border-sand-border/80 shadow-[0_20px_50px_-24px_rgba(61,44,32,0.1)] flex flex-col justify-between px-6 sm:px-10 xl:px-14 py-7 sm:py-9">
          {/* Top segmented pill switcher */}
          <div className="flex items-center justify-between gap-4">
            <div className="lg:hidden">
              <span className="text-xs font-semibold text-terracotta">Bem-vindo à Verve</span>
            </div>
            {activeTab && (
              <div className="ml-auto inline-flex rounded-full bg-cream p-1 border border-sand-border/70">
                <Link
                  to="/login"
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'login'
                      ? 'bg-surface text-espresso shadow-xs'
                      : 'text-taupe hover:text-espresso'
                  }`}
                >
                  Entrar
                </Link>
                <Link
                  to="/cadastro"
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'register'
                      ? 'bg-surface text-espresso shadow-xs'
                      : 'text-taupe hover:text-espresso'
                  }`}
                >
                  Criar conta
                </Link>
              </div>
            )}
          </div>

          {/* Centered Form Content */}
          <div className="w-full max-w-[400px] mx-auto my-auto py-8 animate-soft-up">
            {children}
          </div>

          {/* Subtle minimal bottom bar */}
          <footer className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-sand-border/70 text-xs text-taupe-light">
            <span>© 2026 Verve Store</span>
            <div className="flex items-center gap-4">
              <a href="#privacidade" className="hover:text-espresso transition-colors">
                Privacidade
              </a>
              <a href="#termos" className="hover:text-espresso transition-colors">
                Termos
              </a>
              <a href="#ajuda" className="hover:text-espresso transition-colors">
                Ajuda
              </a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export function StoreHeader() {
  const { user, logout } = useAuth();
  const firstName = user?.fullName.split(' ')[0];

  return (
    <header className="sticky top-0 z-30 w-full bg-surface/90 backdrop-blur-md border-b border-sand-border">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-6 md:px-10">
        <div className="flex items-center gap-10">
          <VerveBrand />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-taupe">
            <a href="#novidades" className="hover:text-espresso transition-colors">Novidades</a>
            <a href="#roupas" className="hover:text-espresso transition-colors">Roupas</a>
            <a href="#calcados" className="hover:text-espresso transition-colors">Calçados</a>
            <a href="#acessorios" className="hover:text-espresso transition-colors">Acessórios</a>
          </nav>
        </div>

        {user && (
          <div className="flex items-center gap-3">
            <Link
              to="/minha-conta"
              className="inline-flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-cream-deep transition-colors"
            >
              <User className="h-3.5 w-3.5 text-terracotta" />
              <span>Olá, {firstName}</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand-border px-3.5 py-2 text-xs font-medium text-taupe hover:border-espresso hover:text-espresso transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

interface CozyFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  requiredMark?: boolean;
  error?: string;
  hint?: ReactNode;
  labelRight?: ReactNode;
  icon?: ReactNode;
}

export function CozyField({
  label,
  requiredMark,
  error,
  hint,
  labelRight,
  icon,
  type = 'text',
  id,
  className = '',
  ...props
}: CozyFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-[13px] font-semibold text-espresso">
          {label}
          {requiredMark && <span className="ml-0.5 text-terracotta">*</span>}
        </label>
        {labelRight}
      </div>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe-light">
            {icon}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          className={`h-12 w-full rounded-xl border bg-cream/65 text-sm text-espresso placeholder:text-taupe-light outline-none transition-all focus:bg-surface focus:ring-4 ${
            icon ? 'pl-10 pr-4' : 'px-4'
          } ${isPassword ? 'pr-11' : ''} ${
            error
              ? 'border-danger focus:border-danger focus:ring-danger/10'
              : 'border-sand-border hover:border-taupe-light focus:border-terracotta focus:ring-terracotta/12'
          } ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-taupe-light hover:text-espresso transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error && <p className="text-xs font-medium text-danger">{error}</p>}
      {!error && hint && <div className="text-xs text-taupe-light">{hint}</div>}
    </div>
  );
}

export function CozySocialButtons({ onSelect }: { onSelect: (provider: string) => void }) {
  return (
    <div className="space-y-4">
      <div className="relative flex items-center">
        <div className="flex-grow border-t border-sand-border" />
        <span className="mx-3 text-xs font-medium text-taupe-light">ou continue com</span>
        <div className="flex-grow border-t border-sand-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelect('Google')}
          className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-sand-border bg-surface text-sm font-medium text-espresso transition-all hover:bg-cream hover:border-taupe-light cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          </svg>
          Google
        </button>

        <button
          type="button"
          onClick={() => onSelect('Facebook')}
          className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-sand-border bg-surface text-sm font-medium text-espresso transition-all hover:bg-cream hover:border-taupe-light cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#1877F2"
              d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
            />
          </svg>
          Facebook
        </button>
      </div>
    </div>
  );
}
