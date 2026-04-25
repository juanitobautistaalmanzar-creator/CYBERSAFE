import { MdNotifications, MdSearch, MdShield } from 'react-icons/md'

export default function Navbar({ title = 'Dashboard' }) {
  const email = localStorage.getItem('user_email') || 'user@cybersafe.io'
  const initials = email.slice(0, 2).toUpperCase()

  return (
    <header
      className="flex items-center justify-between px-8 py-4"
      style={{ borderBottom: '1px solid #1E3A5F', background: '#0A0F1F', position: 'sticky', top: 0, zIndex: 10 }}
    >
      {/* Título de la página */}
      <h2 className="font-orbitron text-base font-semibold text-white tracking-wider">{title}</h2>

      {/* Acciones */}
      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="relative hidden md:block">
          <MdSearch size={14} color="#4B5563" style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)' }} />
          <input
            className="cyber-input text-sm"
            style={{ paddingLeft:30, paddingTop:7, paddingBottom:7, width:200 }}
            placeholder="Search..."
          />
        </div>

        {/* Notificaciones */}
        <button
          className="relative p-2 rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-cyan-400/10 transition-all"
          style={{ background:'none', border:'1px solid #1E3A5F', cursor:'pointer' }}
        >
          <MdNotifications size={18} />
          <span style={{
            position:'absolute', top:6, right:6, width:7, height:7,
            borderRadius:'50%', background:'#EF4444', border:'1.5px solid #0A0F1F'
          }}/>
        </button>

        {/* Avatar */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/5 transition-colors"
          style={{ border:'1px solid #1E3A5F' }}
        >
          <div
            className="flex items-center justify-center rounded-lg font-orbitron font-bold text-xs"
            style={{ width:28, height:28, background:'linear-gradient(135deg,#3B82F6,#1D4ED8)', color:'white', flexShrink:0 }}
          >
            {initials}
          </div>
          <span className="text-xs font-rajdhani text-gray-400 hidden sm:block max-w-28 truncate">{email}</span>
        </div>
      </div>
    </header>
  )
}
