import { ShieldCheck, Package, User, CreditCard, LogOut } from 'lucide-react';
import { AuthHeader, Footer } from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';

export function AccountPage() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8FE]">
      <AuthHeader showUserBar />

      <main className="flex-1 py-12">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Sidebar — Figma "Minhas Informações" menu */}
            <aside className="md:col-span-4 lg:col-span-3 rounded-[4px] bg-white p-7 shadow-[0_4px_20px_rgba(31,31,31,0.04)]">
              <nav className="divide-y divide-light-gray-2 text-sm">
                <div className="pb-4 font-bold text-dark-gray-2 flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Meu Perfil
                </div>
                <div className="py-4 text-dark-gray-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Meus Pedidos
                  <span className="ml-auto text-[11px] rounded bg-light-gray-3 px-2 py-0.5">Em breve</span>
                </div>
                <div className="py-4 font-bold text-primary flex items-center gap-2">
                  Minhas Informações
                </div>
                <div className="py-4 text-dark-gray-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Métodos de Pagamento
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="pt-4 w-full text-left font-medium text-error hover:underline flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sair da conta
                </button>
              </nav>
            </aside>

            {/* Main Profile Card */}
            <section className="md:col-span-8 lg:col-span-9 rounded-[4px] bg-white p-7 sm:p-8 shadow-[0_4px_20px_rgba(31,31,31,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-light-gray-2">
                <h1 className="text-lg font-bold text-dark-gray-2">Minhas Informações</h1>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-xs font-semibold text-[#2E8B4B]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Autenticado via JWT ({user.role})
                </span>
              </div>

              <div className="py-6 border-b border-light-gray-2 space-y-3">
                <h2 className="text-base font-bold text-dark-gray-2 mb-3">Informações Pessoais</h2>
                <InfoRow label="Nome" value={user.fullName} />
                <InfoRow label="CPF" value={user.cpf} />
                <InfoRow label="Email" value={user.email} />
                <InfoRow label="Celular" value={user.phone} />
              </div>

              <div className="pt-6 space-y-3">
                <h2 className="text-base font-bold text-dark-gray-2 mb-3">Informações de Entrega</h2>
                {user.address ? (
                  <>
                    <InfoRow
                      label="Endereço"
                      value={`${user.address.street}, ${user.address.number}${
                        user.address.complement ? ` — ${user.address.complement}` : ''
                      }`}
                    />
                    <InfoRow label="Bairro" value={user.address.neighborhood} />
                    <InfoRow label="Cidade" value={`${user.address.city}, ${user.address.state}`} />
                    <InfoRow label="CEP" value={user.address.zipCode} />
                  </>
                ) : (
                  <p className="text-sm text-light-gray">Nenhum endereço cadastrado.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 text-sm">
      <span className="text-light-gray font-medium">{label}:</span>
      <span className="text-dark-gray font-medium">{value}</span>
    </div>
  );
}
