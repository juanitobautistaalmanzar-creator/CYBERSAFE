import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { MdShield, MdLock, MdWifi, MdHistory, MdTrendingUp } from 'react-icons/md'

function StatCard({ icon: Icon, label, value, color, onClick }) {
  return (
    <div className="cyber-card cursor-pointer hover:border-blue-500/40 transition-all duration-200" onClick={onClick}
      style={{borderColor:'#1E3A5F'}}>
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 rounded-lg" style={{background:`${color}22`,border:`1px solid ${color}44`}}>
          <Icon size={20} color={color}/>
        </div>
        <MdTrendingUp size={14} color="#4B5563"/>
      </div>
      <p className="text-2xl font-orbitron font-bold text-white">{value}</p>
      <p className="text-xs text-gray-400 font-rajdhani mt-1 tracking-wider">{label}</p>
    </div>
  )
}

function StrengthRing({ score }) {
  const r = 54, circ = 2 * Math.PI * r
  const color = score >= 80 ? '#10B981' : score >= 50 ? '#F59E0B' : '#EF4444'
  const label = score >= 80 ? 'Strong' : score >= 50 ? 'Fair' : 'Weak'
  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r={r} fill="none" stroke="#1E3A5F" strokeWidth="10"/>
      <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
        strokeDasharray={circ} strokeDashoffset={circ * (1 - score/100)}
        strokeLinecap="round" transform="rotate(-90 70 70)"
        style={{filter:`drop-shadow(0 0 8px ${color}88)`,transition:'all 1s ease'}}/>
      <text x="70" y="62" textAnchor="middle" fill="white" fontSize="22" fontFamily="Orbitron" fontWeight="700">{score}%</text>
      <text x="70" y="82" textAnchor="middle" fill={color} fontSize="12" fontFamily="Rajdhani" fontWeight="600">{label}</text>
    </svg>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({ passwords: 0, open_ports: 0, logs: 0 })
  const [score, setScore] = useState(83)
  const navigate = useNavigate()
  const user = localStorage.getItem('user_email') || 'User'

  useEffect(() => {
    api.get('/passwords/').then(r => setStats(s => ({...s, passwords: r.data.length}))).catch(()=>{})
    api.get('/scanner/logs').then(r => {
      const logs = r.data
      const open = logs.reduce((a,l) => a + l.open, 0)
      setStats(s => ({...s, open_ports: open, logs: logs.length}))
    }).catch(()=>{})
  }, [])

  return (
    <div className="p-8 animate-fadein">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-orbitron text-2xl font-bold text-white">Welcome Back!</h1>
        <p className="text-gray-400 font-rajdhani mt-1">Your cybersecurity overview</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard icon={MdLock}    label="PASSWORDS STORED" value={stats.passwords} color="#3B82F6" onClick={() => navigate('/vault')}/>
        <StatCard icon={MdWifi}    label="OPEN PORTS FOUND"  value={stats.open_ports} color="#F59E0B" onClick={() => navigate('/scanner')}/>
        <StatCard icon={MdHistory} label="SCAN LOGS"         value={stats.logs}     color="#10B981" onClick={() => navigate('/logs')}/>
      </div>

      {/* Main cards */}
      <div className="grid grid-cols-2 gap-4">
        {/* Password Strength */}
        <div className="cyber-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-orbitron text-sm font-semibold text-white">Password Strength</h3>
            <MdShield size={16} color="#00E5FF"/>
          </div>
          <div className="flex items-center gap-6">
            <StrengthRing score={score}/>
            <div>
              <p className="text-gray-400 text-sm font-rajdhani mb-2">{stats.passwords} passwords stored</p>
              <button className="btn-primary text-xs py-2" style={{width:'auto',padding:'8px 16px'}}
                onClick={() => navigate('/vault')}>
                MANAGE VAULT
              </button>
            </div>
          </div>
        </div>

        {/* Quick scan */}
        <div className="cyber-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-orbitron text-sm font-semibold text-white">Port Scanner</h3>
            <MdWifi size={16} color="#00E5FF"/>
          </div>
          <p className="text-gray-400 text-sm font-rajdhani mb-4">Scan your network for open ports and vulnerabilities.</p>
          <button className="btn-primary text-xs py-2" style={{width:'auto',padding:'8px 16px',background:'linear-gradient(135deg,#10B981,#059669)'}}
            onClick={() => navigate('/scanner')}>
            ▶ SCAN NOW
          </button>
          <div className="mt-4 space-y-2">
            {[{ip:'192.168.1.10',label:'Secure',cls:'badge-secure'},{ip:'78.112.210.5',label:'At Risk',cls:'badge-risk'}].map(i => (
              <div key={i.ip} className="flex items-center justify-between py-1.5 px-3 rounded-lg" style={{background:'#111827'}}>
                <span className="text-sm font-rajdhani text-gray-300">{i.ip}</span>
                <span className={`text-xs px-2 py-0.5 rounded font-rajdhani font-semibold ${i.cls}`}>{i.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
