import { useState, useEffect } from 'react'
import api from '../services/api'
import { MdHistory, MdWifi, MdRefresh } from 'react-icons/md'

export default function ActivityLogs() {
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/scanner/logs')
      setLogs(data)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="p-8 animate-fadein">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-orbitron text-xl font-bold text-white">Activity Logs</h1>
          <p className="text-gray-400 text-sm font-rajdhani mt-1">Audit trail of all scanner activity</p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-white px-3 py-2 rounded-lg transition-colors font-rajdhani"
          style={{border:'1px solid #1E3A5F',background:'transparent'}}>
          <MdRefresh size={15}/> Refresh
        </button>
      </div>

      <div className="cyber-card">
        {loading ? (
          <div className="text-center py-12 text-gray-500 font-rajdhani">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16 text-gray-500 font-rajdhani">
            <MdHistory size={40} color="#1E3A5F" style={{margin:'0 auto 12px'}}/>
            No scan logs yet. Run your first scan.
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="grid grid-cols-4 gap-4 px-4 pb-3 mb-2 text-xs text-gray-500 font-rajdhani tracking-wider"
              style={{borderBottom:'1px solid #1E3A5F'}}>
              <span>TARGET</span><span>PORTS</span><span>OPEN</span><span>DATE</span>
            </div>
            {/* Rows */}
            <div className="space-y-1">
              {logs.map((log, i) => {
                const risk = log.open > 5 ? 'badge-vulnerable' : log.open > 2 ? 'badge-risk' : 'badge-secure'
                const riskLabel = log.open > 5 ? 'High Risk' : log.open > 2 ? 'At Risk' : 'Secure'
                return (
                  <div key={i} className="grid grid-cols-4 gap-4 px-4 py-3 rounded-lg items-center transition-colors hover:bg-white/5"
                    style={{background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent'}}>
                    <div className="flex items-center gap-2">
                      <MdWifi size={14} color="#3B82F6"/>
                      <span className="font-mono text-sm text-gray-200">{log.target}</span>
                    </div>
                    <span className="text-sm font-rajdhani text-gray-400">{log.ports}</span>
                    <span className={`text-xs px-2 py-0.5 rounded font-rajdhani font-semibold w-fit ${risk}`}>
                      {log.open} — {riskLabel}
                    </span>
                    <span className="text-xs text-gray-500 font-rajdhani">{new Date(log.date).toLocaleString()}</span>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
