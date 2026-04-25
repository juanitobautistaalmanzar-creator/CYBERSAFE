import { useState } from 'react'
import api from '../services/api'
import { MdWifi, MdPlayArrow, MdLock, MdWarning, MdCheckCircle, MdStop } from 'react-icons/md'

const COMMON_PORTS = [21, 22, 23, 25, 53, 80, 443, 3306, 5432, 6379, 27017]

const RISK_PORTS = new Set([21, 23]) // FTP y Telnet son de alto riesgo si están abiertos

export default function PortScanner() {
  const [target, setTarget]   = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [scanned, setScanned] = useState(null)
  const [error, setError]     = useState('')

  const scan = async () => {
    if (!target.trim()) return
    setLoading(true)
    setResults([])
    setError('')
    try {
      const { data } = await api.post('/scanner/', { target: target.trim(), ports: COMMON_PORTS })
      setResults(data.results)
      setScanned(target.trim())
    } catch (err) {
      const msg = err.response?.data?.detail || 'Error al escanear. Verifica que el target sea válido y no sea una IP privada.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const open   = results.filter(r => r.status === 'open')
  const closed = results.filter(r => r.status === 'closed')

  const getRiskLabel = (port, status) => {
    if (status !== 'open') return null
    if (RISK_PORTS.has(port)) return { label: 'High Risk', color: '#EF4444', bg: 'rgba(239,68,68,0.1)' }
    return { label: 'Open', color: '#10B981', bg: 'rgba(16,185,129,0.08)' }
  }

  return (
    <div className="p-8 animate-fadein">
      <div className="mb-6">
        <h1 className="font-orbitron text-xl font-bold text-white">Port Scanner</h1>
        <p className="text-gray-400 text-sm font-rajdhani mt-1">Escanea un host en busca de puertos abiertos</p>
      </div>

      {/* Warning legal */}
      <div className="mb-5 px-4 py-3 rounded-lg font-rajdhani text-sm badge-risk flex items-center gap-2">
        <MdWarning size={16}/>
        Solo escanea hosts que sean de tu propiedad o que tengas permiso explícito para testear.
        IPs privadas y localhost están bloqueados.
      </div>

      {/* Input + scan */}
      <div className="cyber-card mb-5">
        <label htmlFor="scan-target" className="block text-xs text-gray-400 mb-2 tracking-wider font-rajdhani">
          TARGET IP / HOSTNAME
        </label>
        <div className="flex gap-3">
          <input
            id="scan-target"
            className="cyber-input flex-1"
            placeholder="8.8.8.8 o example.com"
            value={target}
            onChange={e => setTarget(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !loading && scan()}
            disabled={loading}
          />
          <button
            className="btn-primary flex items-center gap-2 text-xs"
            style={{width:'auto',padding:'10px 20px'}}
            onClick={scan}
            disabled={loading || !target.trim()}
          >
            {loading ? <><MdStop size={16}/> SCANNING...</> : <><MdPlayArrow size={18}/> SCAN</>}
          </button>
        </div>

        {/* Ports list */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {COMMON_PORTS.map(p => (
            <span key={p} className="text-xs px-2 py-0.5 rounded font-mono"
              style={{background:'rgba(0,229,255,0.06)',border:'1px solid #1E3A5F',color:'#6B7280'}}>
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div role="alert" className="mb-5 px-4 py-3 rounded-lg font-rajdhani text-sm badge-vulnerable flex items-center gap-2">
          <MdWarning size={16}/> {error}
        </div>
      )}

      {/* Scan animation */}
      {loading && (
        <div className="relative cyber-card mb-5 overflow-hidden flex items-center gap-3" style={{height:56}}>
          <div style={{position:'absolute',left:0,right:0,height:2,background:'linear-gradient(90deg,transparent,#00E5FF,transparent)',animation:'scan-line 1.2s linear infinite',top:0}}/>
          <MdWifi size={20} color="#00E5FF"/>
          <span className="font-rajdhani text-cyan-400">Escaneando {target}...</span>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-3 mb-5">
            {[
              {label:'OPEN PORTS',  value:open.length,    color:'#10B981'},
              {label:'CLOSED',      value:closed.length,  color:'#4B5563'},
              {label:'TOTAL PORTS', value:results.length, color:'#3B82F6'},
            ].map(s => (
              <div key={s.label} className="cyber-card text-center" style={{padding:'14px'}}>
                <p className="font-orbitron text-xl font-bold" style={{color:s.color}}>{s.value}</p>
                <p className="text-xs text-gray-400 font-rajdhani tracking-wider mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {open.length > 0 && (
            <div className="mb-4 px-4 py-3 rounded-lg text-sm font-rajdhani" style={{background:'rgba(245,158,11,0.06)',border:'1px solid rgba(245,158,11,0.2)',color:'#F59E0B'}}>
              ⚠ Se encontraron {open.length} puerto(s) abierto(s) en {scanned}.
              {open.some(r => RISK_PORTS.has(r.port)) && ' Algunos tienen protocolos inseguros (FTP/Telnet).'}
            </div>
          )}

          <div className="cyber-card">
            <h3 className="font-orbitron text-sm font-semibold text-white mb-4">Resultados — {scanned}</h3>
            <div className="space-y-1.5">
              {results.map(r => {
                const risk = getRiskLabel(r.port, r.status)
                return (
                  <div key={r.port} className="flex items-center gap-3 px-3 py-2 rounded-lg transition-colors"
                    style={{background: risk ? risk.bg : 'rgba(255,255,255,0.02)'}}>
                    {r.status === 'open'
                      ? <MdCheckCircle size={16} color={risk?.color || '#10B981'}/>
                      : <MdLock size={16} color="#374151"/>}
                    <span className="font-mono text-sm font-semibold w-12" style={{color: r.status === 'open' ? (risk?.color || '#10B981') : '#4B5563'}}>
                      {r.port}
                    </span>
                    <span className="text-xs text-gray-400 font-rajdhani flex-1">{r.service}</span>
                    {risk && (
                      <span className="text-xs px-2 py-0.5 rounded font-rajdhani font-semibold"
                        style={{color: risk.color, background: risk.bg, border:`1px solid ${risk.color}44`}}>
                        {risk.label}
                      </span>
                    )}
                    {r.status === 'closed' && (
                      <span className="text-xs text-gray-600 font-rajdhani">closed</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
