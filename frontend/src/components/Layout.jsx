import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Plus, Zap } from 'lucide-react'

export default function Layout() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex bg-ink-950">
      <aside className="w-60 shrink-0 flex flex-col border-r border-ink-700 bg-ink-900">
        <div className="px-6 py-5 border-b border-ink-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shadow-glow-sm">
              <Zap size={16} className="text-white" />
            </div>
            <span className="font-display text-lg font-700 text-ink-50 tracking-tight">FormFlow</span>
          </div>
          <p className="text-xs text-ink-400 mt-1 font-body">AI-powered form builder</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-body font-medium transition-all duration-150
               ${isActive ? 'bg-accent/15 text-accent border border-accent/20' : 'text-ink-300 hover:text-ink-100 hover:bg-ink-800'}`
            }
          >
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>
        </nav>

        <div className="px-3 py-4 border-t border-ink-700">
          <button
            onClick={() => navigate('/forms/new')}
            className="btn-primary w-full justify-center"
          >
            <Plus size={16} />
            New Form
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}