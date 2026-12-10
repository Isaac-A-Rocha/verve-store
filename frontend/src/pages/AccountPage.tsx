import { CreditCard, LogOut, MapPin, Package, User } from 'lucide-react';
import { StoreHeader } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';

export function AccountPage() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <StoreHeader />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10 animate-fade-up">
          {/* Editorial page header */}
          <div className="mb-10 pb-8 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-subtle">
                Área do Cliente
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl text-ink font-normal">
                Minha Conta
              </h1>
            </div>
            <p className="text-sm text-ink-muted">
              Bem-vindo, <span className="text-ink font-medium">{user.fullName}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Editorial sidebar nav */}
            <aside className="lg:col-span-3">
              <nav className="flex flex-col space-y-1 text-xs font-medium uppercase tracking-[0.14em]">
                <div className="flex items-center gap-3 border-l-2 border-ink bg-surface px-4 py-3.5 text-ink font-semibold">
                  <User className="h-4 w-4 stroke-[1.6]" />
                  Minhas Informações
                </div>
                <div className="flex items-center justify-between border-l-2 border-transparent px-4 py-3.5 text-ink-subtle">
                  <span className="inline-flex items-center gap-3">
                    <Package className="h-4 w-4 stroke-[1.6]" />
                    Meus Pedidos
                  </span>
                  <span className="text-[10px] tracking-widest">Em breve</span>
                </div>
                <div className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3.5 text-ink-subtle">
                  <MapPin className="h-4 w-4 stroke-[1.6]" />
                  Endereços
                </div>
                <div className="flex items-center gap-3 border-l-2 border-transparent px-4 py-3.5 text-ink-subtle">
                  <CreditCard className="h-4 w-4 stroke-[1.6]" />
                  Pagamentos
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="mt-4 flex items-center gap-3 border-l-2 border-transparent px-4 py-3.5 text-left text-danger hover:bg-danger/5 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4 stroke-[1.6]" />
                  Sair da conta
                </button>
              </nav>
            </aside>

            {/* Account Content */}
            <section className="lg:col-span-9 space-y-6">
              {/* Dados Pessoais */}
              <div className="rounded-[2px] border border-line bg-surface p-7 sm:p-9">
                <div className="flex items-center justify-between pb-4 border-b border-line mb-6">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                    Dados Pessoais
                  </h2>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                    Membro Verve
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <DetailItem label="Nome Completo" value={user.fullName} />
                  <DetailItem label="CPF" value={user.cpf} />
                  <DetailItem label="E-mail" value={user.email} />
                  <DetailItem label="Celular" value={user.phone} />
                </div>
              </div>

              {/* Endereço Principal */}
              <div className="rounded-[2px] border border-line bg-surface p-7 sm:p-9">
                <div className="flex items-center justify-between pb-4 border-b border-line mb-6">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                    Endereço Principal
                  </h2>
                </div>

                {user.address ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <DetailItem
                      label="Logradouro"
                      value={`${user.address.street}, ${user.address.number}${
                        user.address.complement ? ` — ${user.address.complement}` : ''
                      }`}
                    />
                    <DetailItem label="Bairro" value={user.address.neighborhood} />
                    <DetailItem label="Cidade / UF" value={`${user.address.city}, ${user.address.state}`} />
                    <DetailItem label="CEP" value={user.address.zipCode} />
                  </div>
                ) : (
                  <p className="text-sm text-ink-subtle">Nenhum endereço principal cadastrado.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-surface py-6">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 md:px-10 text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
          <span>© 2026 VERVE STORE</span>
          <div className="flex items-center gap-6">
            <a href="#privacidade" className="hover:text-ink transition-colors">Privacidade</a>
            <a href="#termos" className="hover:text-ink transition-colors">Termos</a>
            <a href="#contato" className="hover:text-ink transition-colors">Atendimento</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-subtle">{label}</p>
      <p className="text-sm font-medium text-ink">{value}</p>
    </div>
  );
}
