import { CreditCard, LogOut, MapPin, Package, User } from 'lucide-react';
import { StoreHeader } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';

export function AccountPage() {
  const { user, logout } = useAuth();
  if (!user) return null;
  const firstName = user.fullName.split(' ')[0];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <StoreHeader />

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-[1160px] px-6 md:px-10 animate-soft-up">
          <div className="mb-8 space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-espresso">
              Olá, {firstName}
            </h1>
            <p className="text-sm text-taupe">
              Gerencie suas informações pessoais, endereços e acompanhe seus pedidos.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-3 rounded-3xl border border-sand-border bg-surface p-4 shadow-[0_12px_36px_-20px_rgba(61,44,32,0.08)]">
              <nav className="space-y-1 text-sm font-medium">
                <div className="flex items-center gap-3 rounded-2xl bg-terracotta-soft px-4 py-3 text-terracotta font-semibold">
                  <User className="h-4 w-4" />
                  Minhas Informações
                </div>
                <div className="flex items-center justify-between rounded-2xl px-4 py-3 text-taupe">
                  <span className="inline-flex items-center gap-3">
                    <Package className="h-4 w-4" />
                    Meus Pedidos
                  </span>
                  <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] text-taupe-light">Em breve</span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl px-4 py-3 text-taupe">
                  <MapPin className="h-4 w-4" />
                  Endereços
                </div>
                <div className="flex items-center gap-3 rounded-2xl px-4 py-3 text-taupe">
                  <CreditCard className="h-4 w-4" />
                  Pagamentos
                </div>
                <div className="pt-2 mt-2 border-t border-sand-border">
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-danger hover:bg-danger/8 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Sair da conta
                  </button>
                </div>
              </nav>
            </aside>

            {/* Content Cards */}
            <section className="lg:col-span-8 xl:col-span-9 space-y-6">
              <div className="rounded-3xl border border-sand-border bg-surface p-7 sm:p-8 shadow-[0_12px_36px_-20px_rgba(61,44,32,0.08)]">
                <div className="flex items-center justify-between pb-4 border-b border-sand-border mb-6">
                  <h2 className="text-base font-bold text-espresso">Dados Pessoais</h2>
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-medium text-taupe">
                    Cliente Verve
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <InfoItem label="Nome completo" value={user.fullName} />
                  <InfoItem label="CPF" value={user.cpf} />
                  <InfoItem label="E-mail" value={user.email} />
                  <InfoItem label="Celular" value={user.phone} />
                </div>
              </div>

              <div className="rounded-3xl border border-sand-border bg-surface p-7 sm:p-8 shadow-[0_12px_36px_-20px_rgba(61,44,32,0.08)]">
                <div className="flex items-center justify-between pb-4 border-b border-sand-border mb-6">
                  <h2 className="text-base font-bold text-espresso">Endereço Principal</h2>
                </div>

                {user.address ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <InfoItem
                      label="Logradouro"
                      value={`${user.address.street}, ${user.address.number}${
                        user.address.complement ? ` — ${user.address.complement}` : ''
                      }`}
                    />
                    <InfoItem label="Bairro" value={user.address.neighborhood} />
                    <InfoItem label="Cidade / UF" value={`${user.address.city}, ${user.address.state}`} />
                    <InfoItem label="CEP" value={user.address.zipCode} />
                  </div>
                ) : (
                  <p className="text-sm text-taupe-light">Nenhum endereço cadastrado.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-sand-border bg-surface py-6">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 md:px-10 text-xs text-taupe-light">
          <span>© 2026 Verve Store</span>
          <div className="flex items-center gap-5">
            <a href="#privacidade" className="hover:text-espresso transition-colors">Privacidade</a>
            <a href="#termos" className="hover:text-espresso transition-colors">Termos</a>
            <a href="#atendimento" className="hover:text-espresso transition-colors">Atendimento</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-taupe-light">{label}</p>
      <p className="text-sm font-semibold text-espresso">{value}</p>
    </div>
  );
}
