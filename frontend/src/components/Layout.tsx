import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ChevronLeft, ChevronRight, Eye, EyeOff, LogOut, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

import slideAthleisure from '../assets/campaign/slide-1-athleisure.jpg';
import slideRunning from '../assets/campaign/slide-2-running.jpg';
import slideGym from '../assets/campaign/slide-3-gym.jpg';
import slideBeachVolley from '../assets/campaign/slide-4-beachvolley.jpg';
import slideWellness from '../assets/campaign/slide-5-wellness.jpg';

interface CampaignSlide {
  id: string;
  image: string;
  alt: string;
  objectPosition: string;
  badge: string;
  headline: string;
  caption: string;
  pills: string[];
}

const CAMPAIGN_SLIDES: CampaignSlide[] = [
  {
    id: 'athleisure',
    image: slideAthleisure,
    alt: 'Verve Athletics — Athleisure e rotina esportiva ao ar livre',
    objectPosition: '50% 18%',
    badge: 'Athleisure · Rotina',
    headline: 'Movimento, conforto e performance em cada detalhe.',
    caption: 'Roupas esportivas e acessórios técnicos criados para o treino, a corrida e a sua rotina.',
    pills: ['Tecido Respirável', 'Bolsas & Garrafas', 'Troca Fácil'],
  },
  {
    id: 'running',
    image: slideRunning,
    alt: 'Verve Athletics — Corredores com óculos de corrida ao ar livre',
    objectPosition: '50% 24%',
    badge: 'Corrida · Performance',
    headline: 'Leveza para ir mais longe a cada quilômetro.',
    caption: 'Óculos esportivos de alta proteção, peças ultraleves e tênis feitos para acompanhar o seu ritmo.',
    pills: ['Óculos UV400', 'Secagem Rápida', 'Alta Leveza'],
  },
  {
    id: 'gym',
    image: slideGym,
    alt: 'Verve Athletics — Casal treinando em estúdio moderno e iluminado',
    objectPosition: '50% 28%',
    badge: 'Treino · Força',
    headline: 'Conforto e sustentação para evoluir juntos.',
    caption: 'Conjuntos de compressão inteligente, camisetas dry-fit e acessórios para cada série.',
    pills: ['Compressão Leve', 'Toque Macio', 'Zero Transparência'],
  },
  {
    id: 'beachvolley',
    image: slideBeachVolley,
    alt: 'Verve Athletics — Vôlei de praia ao pôr do sol',
    objectPosition: '50% 28%',
    badge: 'Beach Sports · Vôlei',
    headline: 'Energia ao ar livre sob o sol da praia.',
    caption: 'Proteção solar UV50+, viseiras, óculos esportivos e modelagem livre para jogar na areia.',
    pills: ['Proteção UV50+', 'Viseiras & Óculos', 'Areia & Sol'],
  },
  {
    id: 'wellness',
    image: slideWellness,
    alt: 'Verve Athletics — Yoga e mobilidade ao ar livre',
    objectPosition: '50% 42%',
    badge: 'Yoga & Bem-estar',
    headline: 'Equilíbrio entre intensidade e recuperação.',
    caption: 'Tecidos segunda pele, tapetes e garrafas térmicas pensados para o seu momento de pausa.',
    pills: ['Segunda Pele', 'Tapetes & Garrafas', 'Flexibilidade Total'],
  },
];

const SLIDE_INTERVAL_MS = 5500;

export function ThemeToggleButton() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
      title={isDark ? 'Modo claro' : 'Modo escuro suave'}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-sand-border bg-cream/80 text-taupe transition-colors hover:border-taupe-light hover:text-espresso cursor-pointer"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function VerveBrand({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 select-none transition-opacity hover:opacity-85 ${
        light ? 'text-white' : 'text-espresso'
      }`}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold tracking-tight ${
          light
            ? 'bg-white/20 backdrop-blur-md text-white border border-white/25'
            : 'bg-terracotta text-white shadow-[0_6px_16px_-4px_rgba(30,77,59,0.45)]'
        }`}
      >
        V
      </span>
      <div className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-[-0.03em] uppercase">verve</span>
        <span
          className={`text-[9px] font-semibold tracking-[0.2em] uppercase mt-0.5 ${
            light ? 'text-white/80' : 'text-taupe-light'
          }`}
        >
          athletics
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

export function AuthCozyLayout({ children, activeTab }: AuthCozyLayoutProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % CAMPAIGN_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSlide = CAMPAIGN_SLIDES[currentIndex];

  const goPrev = () =>
    setCurrentIndex((prev) => (prev - 1 + CAMPAIGN_SLIDES.length) % CAMPAIGN_SLIDES.length);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % CAMPAIGN_SLIDES.length);

  return (
    <div className="min-h-screen w-full bg-cream p-3 sm:p-5 lg:p-6 flex items-stretch justify-center">
      <div className="w-full max-w-[1360px] grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 lg:gap-6 items-stretch">
        {/* Left Framed 5-Slide Athletic Carousel Panel */}
        <aside
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative md:col-span-6 rounded-[24px] lg:rounded-[28px] overflow-hidden bg-[#1D2B24] min-h-[420px] sm:min-h-[480px] md:min-h-[640px] lg:min-h-full shadow-[0_20px_50px_-20px_rgba(23,26,24,0.22)] select-none"
        >
          {/* Stacked slides for silky crossfade + gentle zoom */}
          {CAMPAIGN_SLIDES.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.alt}
                style={{ objectPosition: slide.objectPosition }}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-out ${
                  isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                }`}
              />
            );
          })}

          {/* Warm balanced scrim for crisp text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#101C17]/40 via-[#101C17]/5 to-[#0E1713]/80" />

          <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 xl:p-10">
            {/* Top Bar: Brand + Dynamic Sport Style Badge */}
            <div className="flex items-center justify-between gap-3">
              <VerveBrand light />
              <span
                key={currentSlide.badge}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-xs font-medium text-white animate-soft-up"
              >
                <Activity className="h-3.5 w-3.5" />
                {currentSlide.badge}
              </span>
            </div>

            {/* Bottom Storytelling + Carousel Controls */}
            <div className="space-y-4 lg:space-y-5">
              <div key={currentSlide.id} className="max-w-md space-y-2.5 lg:space-y-3 animate-soft-up">
                <h2 className="text-2xl lg:text-3xl xl:text-[34px] font-bold leading-[1.15] tracking-[-0.025em] text-white">
                  {currentSlide.headline}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-white/85">{currentSlide.caption}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {currentSlide.pills.map((pill) => (
                    <span
                      key={pill}
                      className="rounded-full bg-white/18 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] sm:text-xs font-medium text-white/95"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Slide Indicators + Prev/Next Buttons */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2" role="tablist" aria-label="Estilos esportivos">
                  {CAMPAIGN_SLIDES.map((slide, idx) => {
                    const active = idx === currentIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Ver slide ${idx + 1}: ${slide.badge}`}
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          active ? 'w-9 bg-white' : 'w-4 bg-white/40 hover:bg-white/70'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Slide anterior"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/18 backdrop-blur-md border border-white/25 text-white hover:bg-white/30 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Próximo slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/18 backdrop-blur-md border border-white/25 text-white hover:bg-white/30 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Clean Modern Surface Form Panel */}
        <main className="md:col-span-6 rounded-[24px] lg:rounded-[28px] bg-surface border border-sand-border/90 shadow-[0_20px_50px_-24px_rgba(23,26,24,0.08)] flex flex-col justify-between px-6 sm:px-8 lg:px-10 xl:px-14 py-7 sm:py-9 transition-colors duration-300">
          <div className="flex items-center justify-between gap-3">
            <div className="md:hidden">
              <span className="text-xs font-semibold text-terracotta">Verve Athletics</span>
            </div>
            <div className="ml-auto flex items-center gap-2.5">
              {activeTab && (
                <div className="inline-flex rounded-full bg-cream p-1 border border-sand-border/80">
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
              <ThemeToggleButton />
            </div>
          </div>

          <div className="w-full max-w-[400px] mx-auto my-auto py-8 animate-soft-up">
            {children}
          </div>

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
                Suporte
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
            <a href="#corrida" className="hover:text-espresso transition-colors">Corrida</a>
            <a href="#treino" className="hover:text-espresso transition-colors">Treino</a>
            <a href="#athleisure" className="hover:text-espresso transition-colors">Athleisure</a>
            <a href="#calcados" className="hover:text-espresso transition-colors">Calçados</a>
            <a href="#acessorios" className="hover:text-espresso transition-colors">Acessórios</a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggleButton />
          {user && (
            <>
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
            </>
          )}
        </div>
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
          className={`h-12 w-full rounded-xl border bg-cream/70 text-sm text-espresso placeholder:text-taupe-light outline-none transition-all focus:bg-surface focus:ring-4 ${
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
