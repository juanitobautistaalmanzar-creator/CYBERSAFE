import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { logout } from '../../services/auth'
import Navbar from './Navbar'
import {
  MdDashboard, MdLock, MdWifi, MdHistory, MdSettings, MdLogout, MdShield
} from 'react-icons/md'

const NAV = [
  { to: '/',        icon: MdDashboard, label: 'Dashboard'      },
  { to: '/vault',   icon: MdLock,      label: 'Password Vault' },
  { to: '/scanner', icon: MdWifi,      label: 'Port Scanner'   },
  { to: '/logs',    icon: MdHistory,   label: 'Activity Logs'  },
  { to: '/settings',icon: MdSettings,  label: 'Settings'       },
]

const PAGE_TITLES = {
  '/':        'Dashboard',
  '/vault':   'Password Vault',
  '/scanner': 'Port Scanner',
  '/logs':    'Activity Logs',
  '/settings':'Settings',
}

export default function Sidebar() {
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] || 'CiberSafe'

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0A0F1F' }}>

      {/* ── Sidebar ── */}
      <aside
        className="w-56 flex-shrink-0 flex flex-col cyber-grid"
        style={{ borderRight: '1px solid #1E3A5F' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5" style={{ borderBottom: '1px solid #1E3A5F' }}>
          <div
            className="animate-pulse-cyan rounded-lg p-1.5"
            style={{ background: 'rgba(0,229,255,0.1)', border: '1px solid #00E5FF44' }}
          >
            <MdShield size={22} color="#00E5FF" />
          </div>
          <span
            className="font-orbitron font-black text-sm tracking-widest text-glow"
            style={{ color: '#00E5FF' }}
          >
            CYBERSAFE
          </span>
        </div>

        {/* Navegación */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-rajdhani font-semibold transition-all duration-200 ${
                  isActive ? 'text-cyan' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
              style={({ isActive }) =>
                isActive
                  ? { background: 'rgba(0,229,255,0.08)', border: '1px solid #00E5FF33', color: '#00E5FF' }
                  : {}
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid #1E3A5F' }}>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-rajdhani font-semibold text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <MdLogout size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Contenido principal ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

    </div>
  )
}
