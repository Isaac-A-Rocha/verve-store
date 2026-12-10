import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function VerveLogo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-[6px] font-extrabold text-base tracking-tight transition-transform group-hover:scale-105 ${
          light ? 'bg-white text-dark-gray' : 'bg-primary text-white'
        }`}
      >
        V&gt;
      </span>
      <span
        className={`text-2xl font-semibold tracking-tight ${
          light ? 'text-white' : 'text-primary'
        }`}
      >
        Verve Store
      </span>
    </Link>
  );
}

export function AuthHeader({ showUserBar = false }: { showUserBar?: boolean }) {
  const { user, logout } = useAuth();
  const firstName = user?.fullName.split(' ')[0];

  return (
    <header className="w-full bg-white h-20 border-b border-light-gray-3/80">
      <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 md:px-10">
        <VerveLogo />
        {showUserBar && user && (
          <div className="flex items-center gap-4">
            <Link
              to="/minha-conta"
              className="flex items-center gap-2 text-sm font-medium text-dark-gray-2 hover:text-primary transition-colors"
            >
              <User className="h-4 w-4 text-primary" />
              <span>Olá, {firstName}</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-light-gray-2 px-3 py-1.5 text-xs font-semibold text-dark-gray-2 hover:border-primary hover:text-primary transition-colors cursor-pointer"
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

export function Footer() {
  return (
    <footer className="w-full bg-dark-gray text-white pt-14 pb-8">
      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 pb-12 border-b border-white/20">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-5">
            <VerveLogo light />
            <p className="text-sm leading-6 text-white/80 max-w-xs">
              Moda contemporânea, vestuário essencial e calçados pensados para acompanhar o seu ritmo todos os dias.
            </p>
            <div className="flex items-center gap-5 pt-1 text-white/80">
              <a href="#facebook" aria-label="Facebook" className="hover:text-primary transition-colors">
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
                </svg>
              </a>
              <a href="#instagram" aria-label="Instagram" className="hover:text-primary transition-colors">
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.9 3.9 0 0 1-1.4-.9c-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1m0-2.2C8.7 0 8.3 0 7.1.1 5.8.1 4.9.3 4.2.6c-.8.3-1.5.7-2.1 1.4C1.4 2.6 1 3.3.6 4.2.3 4.9.1 5.8.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.1 1.3.2 2.2.6 2.9.3.8.7 1.5 1.4 2.1.7.7 1.3 1.1 2.1 1.4.7.3 1.6.5 2.9.6 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c1.3-.1 2.2-.2 2.9-.6.8-.3 1.5-.7 2.1-1.4.7-.7 1.1-1.3 1.4-2.1.3-.7.5-1.6.6-2.9.1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.1-1.3-.2-2.2-.6-2.9a5.8 5.8 0 0 0-1.4-2.1A5.8 5.8 0 0 0 19.8.6C19.1.3 18.2.1 16.9.1 15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z" />
                </svg>
              </a>
              <a href="#twitter" aria-label="X / Twitter" className="hover:text-primary transition-colors">
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Informação */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-base font-semibold">Informação</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><a href="#sobre" className="hover:text-white transition-colors">Sobre a Verve Store</a></li>
              <li><a href="#seguranca" className="hover:text-white transition-colors">Segurança</a></li>
              <li><a href="#wishlist" className="hover:text-white transition-colors">Wishlist</a></li>
              <li><a href="#blog" className="hover:text-white transition-colors">Blog</a></li>
              <li><a href="#carreiras" className="hover:text-white transition-colors">Trabalhe conosco</a></li>
              <li><Link to="/minha-conta" className="hover:text-white transition-colors">Meus Pedidos</Link></li>
            </ul>
          </div>

          {/* Categorias */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-base font-semibold">Categorias</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><a href="#camisetas" className="hover:text-white transition-colors">Camisetas</a></li>
              <li><a href="#calcas" className="hover:text-white transition-colors">Calças</a></li>
              <li><a href="#jaquetas" className="hover:text-white transition-colors">Jaquetas</a></li>
              <li><a href="#bones" className="hover:text-white transition-colors">Bonés &amp; Acessórios</a></li>
              <li><a href="#tenis" className="hover:text-white transition-colors">Tênis</a></li>
            </ul>
          </div>

          {/* Contato */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-base font-semibold">Contato</h3>
            <div className="space-y-3 text-sm leading-6 text-white/80">
              <p>Av. Santos Dumont, 1510 - 1º andar - Aldeota, Fortaleza - CE, 60150-161</p>
              <p>(85) 3051-3411</p>
            </div>
          </div>
        </div>

        <p className="pt-6 text-center text-xs text-white/60">
          @ 2026 Verve Store — Todos os direitos reservados
        </p>
      </div>
    </footer>
  );
}

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  requiredMark?: boolean;
  error?: string;
  hint?: ReactNode;
}

export function FormField({
  label,
  requiredMark,
  error,
  hint,
  type = 'text',
  id,
  className = '',
  ...props
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-bold tracking-wide text-dark-gray-2">
        {label} {requiredMark && <span className="text-primary">*</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          className={`h-[60px] w-full rounded-[8px] bg-dark-gray-2/[0.04] px-5 text-base text-dark-gray placeholder:text-dark-gray-3/70 outline-none ring-1 transition-all focus:bg-white focus:ring-2 ${
            error
              ? 'ring-error focus:ring-error'
              : 'ring-transparent hover:ring-light-gray-2 focus:ring-primary'
          } ${isPassword ? 'pr-12' : ''} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-light-gray hover:text-dark-gray-2 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs font-medium text-error">{error}</p>}
      {!error && hint && <div className="text-xs text-dark-gray-3">{hint}</div>}
    </div>
  );
}

export function SocialLoginRow({ onSelect }: { onSelect: (provider: string) => void }) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
      <span className="text-base text-[#4D496F]">Ou faça login com</span>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => onSelect('Google')}
          aria-label="Entrar com Google"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-light-gray-3 transition-colors cursor-pointer"
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onSelect('Facebook')}
          aria-label="Entrar com Facebook"
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-light-gray-3 transition-colors cursor-pointer"
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24">
            <path
              fill="#1877F2"
              d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
