import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function VerveWordmark({ light = false, size = 'md' }: { light?: boolean; size?: 'sm' | 'md' }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-baseline gap-2 select-none transition-opacity hover:opacity-80 ${
        light ? 'text-white' : 'text-ink'
      }`}
    >
      <span
        className={`font-semibold uppercase tracking-[0.3em] ${
          size === 'sm' ? 'text-sm' : 'text-base sm:text-lg'
        }`}
      >
        VERVE
      </span>
      <span
        className={`text-[10px] font-medium uppercase tracking-[0.22em] ${
          light ? 'text-white/70' : 'text-ink-subtle'
        }`}
      >
        STUDIO
      </span>
    </Link>
  );
}

interface AuthSplitLayoutProps {
  children: ReactNode;
  topAction?: ReactNode;
  campaignTag?: string;
  campaignHeadline?: string;
  campaignSubtext?: string;
}

export function AuthSplitLayout({
  children,
  topAction,
  campaignTag = 'COLEÇÃO 01 · ESSENCIAIS URBANOS',
  campaignHeadline = 'Vestuário atemporal para o ritmo da cidade.',
  campaignSubtext = 'Algodão pesado, cortes arquitetônicos e peças pensadas para durar além das tendências.',
}: AuthSplitLayoutProps) {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Left Half: Full-bleed Editorial Campaign Photo */}
      <aside className="relative lg:col-span-6 xl:col-span-7 bg-[#1A1918] overflow-hidden min-h-[210px] sm:min-h-[260px] lg:min-h-screen">
        <img
          src="/images/campaign-editorial.jpg"
          alt="Campanha editorial Verve Store"
          className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
        />
        {/* Subtle editorial scrim for crisp typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/70" />

        <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10 xl:p-14">
          <div className="flex items-center justify-between">
            <VerveWordmark light />
            <span className="hidden sm:inline-block text-[11px] font-medium uppercase tracking-[0.2em] text-white/75">
              Outono / Inverno 26
            </span>
          </div>

          <div className="hidden lg:block max-w-lg space-y-3 pt-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/75">
              {campaignTag}
            </p>
            <h2 className="font-editorial text-4xl xl:text-5xl leading-[1.08] text-white font-normal">
              {campaignHeadline}
            </h2>
            <p className="text-sm leading-relaxed text-white/75 max-w-md pt-1">
              {campaignSubtext}
            </p>
          </div>
        </div>
      </aside>

      {/* Right Half: Minimal Architectural Auth Canvas */}
      <main className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between bg-surface min-h-[calc(100vh-210px)] lg:min-h-screen px-6 sm:px-12 xl:px-16 py-7 sm:py-10">
        {/* Top bar */}
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink-subtle">
              Outono / Inverno 26
            </span>
          </div>
          {topAction}
        </div>

        {/* Centered form container */}
        <div className="w-full max-w-[390px] mx-auto my-auto py-10 animate-fade-up">
          {children}
        </div>

        {/* Minimal single-line legal bar (no bloated e-commerce footer) */}
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-[11px] tracking-wide text-ink-subtle">
          <span>© 2026 VERVE STORE</span>
          <div className="flex items-center gap-5">
            <a href="#privacidade" className="hover:text-ink transition-colors">
              Privacidade
            </a>
            <a href="#termos" className="hover:text-ink transition-colors">
              Termos
            </a>
            <a href="#ajuda" className="hover:text-ink transition-colors">
              Suporte
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}

export function StoreHeader() {
  const { user, logout } = useAuth();
  const firstName = user?.fullName.split(' ')[0];

  return (
    <header className="sticky top-0 z-30 w-full bg-surface/95 backdrop-blur-sm border-b border-line">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 md:px-10">
        <div className="flex items-center gap-10">
          <VerveWordmark />
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
            <a href="#novidades" className="hover:text-ink transition-colors">Novidades</a>
            <a href="#roupas" className="hover:text-ink transition-colors">Roupas</a>
            <a href="#calcados" className="hover:text-ink transition-colors">Calçados</a>
            <a href="#acessorios" className="hover:text-ink transition-colors">Acessórios</a>
          </nav>
        </div>

        {user && (
          <div className="flex items-center gap-5">
            <Link
              to="/minha-conta"
              className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-ink hover:opacity-75 transition-opacity"
            >
              <User className="h-4 w-4 stroke-[1.6]" />
              <span>Olá, {firstName}</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted hover:border-ink hover:text-ink transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 stroke-[1.6]" />
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

interface EditorialFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  requiredMark?: boolean;
  error?: string;
  hint?: ReactNode;
  labelRight?: ReactNode;
}

export function EditorialField({
  label,
  requiredMark,
  error,
  hint,
  labelRight,
  type = 'text',
  id,
  className = '',
  ...props
}: EditorialFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted"
        >
          {label}
          {requiredMark && <span className="ml-0.5 text-ink">*</span>}
        </label>
        {labelRight}
      </div>

      <div className="relative">
        <input
          id={id}
          type={inputType}
          className={`h-12 w-full rounded-[2px] border bg-canvas/70 px-4 text-sm text-ink placeholder:text-ink-subtle/80 outline-none transition-colors focus:bg-surface ${
            error
              ? 'border-danger focus:border-danger'
              : 'border-line hover:border-ink-subtle focus:border-ink'
          } ${isPassword ? 'pr-11' : ''} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-4 w-4 stroke-[1.6]" /> : <Eye className="h-4 w-4 stroke-[1.6]" />}
          </button>
        )}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}
      {!error && hint && <div className="text-xs text-ink-subtle">{hint}</div>}
    </div>
  );
}

export function EditorialSocialButtons({ onSelect }: { onSelect: (provider: string) => void }) {
  return (
    <div className="space-y-4">
      <div className="relative flex items-center">
        <div className="flex-grow border-t border-line" />
        <span className="mx-3 text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
          ou continue com
        </span>
        <div className="flex-grow border-t border-line" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelect('Google')}
          className="flex h-11 items-center justify-center gap-2.5 rounded-[2px] border border-line bg-surface text-xs font-medium tracking-wide text-ink transition-colors hover:border-ink hover:bg-canvas cursor-pointer"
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
          className="flex h-11 items-center justify-center gap-2.5 rounded-[2px] border border-line bg-surface text-xs font-medium tracking-wide text-ink transition-colors hover:border-ink hover:bg-canvas cursor-pointer"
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
