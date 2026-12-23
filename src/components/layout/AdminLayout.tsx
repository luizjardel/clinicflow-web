
import { useNavigate, NavLink, Outlet } from 'react-router-dom'

import {
  LayoutDashboard,
  Stethoscope,
  Users,
  UserRound,
  CalendarDays,
  ClipboardList,
  LogOut,
  Bell,
  HeartPulse,
} from 'lucide-react'

function AdminLayout() {
  const navigate = useNavigate()

  function handleLogout() {
    sessionStorage.removeItem('clinicflow_token')
    navigate('/login', { replace: true })
  }

  const menuItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      path: '/admin',
    },
    {
      label: 'Médicos',
      icon: Stethoscope,
      path: '/admin/medicos',
    },
    {
      label: 'Pacientes',
      icon: Users,
      path: '/admin/pacientes',
    },
    {
      label: 'Recepcionistas',
      icon: UserRound,
      path: '/admin/recepcionistas',
    },
    {
      label: 'Especialidades',
      icon: ClipboardList,
      path: '/admin/especialidades',
    },
    {
      label: 'Agendamentos',
      icon: CalendarDays,
      path: '/admin/agendamentos',
    },
  ]

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <HeartPulse size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              ClinicFlow
            </h1>
            <p className="text-xs text-slate-500">
              Gestão clínica
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu principal
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <div key={item.label}>
                <NavLink
                  to={item.path}
                  end={item.path === '/admin'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon size={20} />
                  {item.label}
                </NavLink>
              </div>
            )
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={20} />
            Sair da conta
          </button>
        </div>
      </aside>

      <div className="ml-64 flex min-h-screen flex-1 flex-col">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Painel Administrativo
            </h2>
            <p className="text-sm text-slate-500">
              Gerencie sua clínica em um só lugar.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              aria-label="Notificações"
              className="relative text-slate-500 hover:text-blue-600"
            >
              <Bell size={21} />
            </button>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                A
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Administrador
                </p>
                <p className="text-xs text-slate-500">
                  ADMIN
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
