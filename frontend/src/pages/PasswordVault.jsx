import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import { MdAdd, MdLock, MdVisibility, MdVisibilityOff, MdDelete, MdSearch, MdContentCopy, MdCheck } from 'react-icons/md'

function AddModal({ onClose, onSaved }) {
  const [form, setForm] = useState({ site: '', username: '', password: '', master_password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const save = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/passwords/', form)
      onSaved()
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Agregar contraseña"
      style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50}}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="cyber-card w-full max-w-md animate-fadein" style={{border:'1px solid #3B82F644'}}>
        <h3 className="font-orbitron text-base font-semibold text-white mb-5">Add Password</h3>
        {error && <div role="alert" className="mb-3 px-3 py-2 rounded-lg text-xs badge-vulnerable font-rajdhani">{error}</div>}
        <form onSubmit={save} className="space-y-3" noValidate>
          {[
            {k:'site',            label:'SITE / APP',        type:'text',     ph:'github.com'},
            {k:'username',        label:'USERNAME / EMAIL',  type:'text',     ph:'user@mail.com'},
            {k:'password',        label:'PASSWORD',          type:'password', ph:'••••••••'},
            {k:'master_password', label:'MASTER PASSWORD',   type:'password', ph:'Tu master password'},
          ].map(({k,label,type,ph}) => (
            <div key={k}>
              <label htmlFor={`add-${k}`} className="block text-xs text-gray-400 mb-1 tracking-wider font-rajdhani">{label}</label>
              <input id={`add-${k}`} className="cyber-input" type={type} placeholder={ph}
                value={form[k]} onChange={e => setForm({...form,[k]:e.target.value})} required/>
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2 rounded-lg text-sm text-gray-400 hover:text-white font-rajdhani transition-colors"
              style={{border:'1px solid #1E3A5F',background:'transparent'}}>Cancel</button>
            <button className="btn-primary flex-1 py-2 text-xs" type="submit" disabled={loading}>
              {loading ? 'SAVING...' : 'SAVE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function RevealModal({ entryId, onClose, onRevealed }) {
  const [master, setMaster] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post(`/passwords/${entryId}/reveal`, { master_password: master })
      onRevealed(data.password)
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Master password incorrecto')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Revelar contraseña"
      style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:50}}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="cyber-card w-full max-w-sm animate-fadein" style={{border:'1px solid #3B82F644'}}>
        <h3 className="font-orbitron text-base font-semibold text-white mb-4">Reveal Password</h3>
        {error && <div role="alert" className="mb-3 px-3 py-2 rounded-lg text-xs badge-vulnerable font-rajdhani">{error}</div>}
        <form onSubmit={submit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="reveal-master" className="block text-xs text-gray-400 mb-1 tracking-wider font-rajdhani">MASTER PASSWORD</label>
            <input id="reveal-master" className="cyber-input" type="password" placeholder="••••••••"
              autoFocus value={master} onChange={e => setMaster(e.target.value)} required />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 py-2 rounded-lg text-sm text-gray-400 hover:text-white font-rajdhani transition-colors"
              style={{border:'1px solid #1E3A5F',background:'transparent'}}>Cancel</button>
            <button className="btn-primary flex-1 py-2 text-xs" type="submit" disabled={loading}>
              {loading ? 'DECRYPTING...' : 'REVEAL'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function PasswordVault() {
  const [entries, setEntries]       = useState([])
  const [search, setSearch]         = useState('')
  const [showAdd, setShowAdd]       = useState(false)
  const [revealId, setRevealId]     = useState(null)
  const [revealed, setRevealed]     = useState({})   // { id: { pass, timeout } }
  const [copied, setCopied]         = useState(null)

  const load = useCallback(() =>
    api.get('/passwords/').then(r => setEntries(r.data)).catch(() => {}), [])

  useEffect(() => { load() }, [load])

  const handleRevealed = (id, password) => {
    // Auto-ocultar después de 20s
    const timeout = setTimeout(() => {
      setRevealed(r => { const c = {...r}; delete c[id]; return c })
    }, 20000)
    setRevealed(r => ({...r, [id]: { password, timeout }}))
  }

  const hidePassword = (id) => {
    const entry = revealed[id]
    if (entry?.timeout) clearTimeout(entry.timeout)
    setRevealed(r => { const c = {...r}; delete c[id]; return c })
  }

  const copy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    } catch {}
  }

  const del = async id => {
    if (!window.confirm('¿Eliminar esta entrada?')) return
    try {
      await api.delete(`/passwords/${id}`)
      hidePassword(id)
      load()
    } catch {}
  }

  const filtered = entries.filter(e =>
    e.site?.toLowerCase().includes(search.toLowerCase()) ||
    e.username?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8 animate-fadein">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-orbitron text-xl font-bold text-white">Password Vault</h1>
          <p className="text-gray-400 text-sm font-rajdhani mt-1">{entries.length} entries stored</p>
        </div>
        <button className="btn-primary flex items-center gap-2 text-xs" style={{width:'auto',padding:'10px 18px'}}
          onClick={() => setShowAdd(true)}>
          <MdAdd size={16}/> ADD PASSWORD
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <MdSearch size={16} color="#4B5563" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>
        <input className="cyber-input" style={{paddingLeft:36}} placeholder="Search vault..."
          aria-label="Buscar en el vault"
          value={search} onChange={e => setSearch(e.target.value)}/>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-500 font-rajdhani">
            <MdLock size={40} color="#1E3A5F" style={{margin:'0 auto 12px'}}/>
            {entries.length === 0 ? 'No hay contraseñas. Agrega la primera.' : 'Sin resultados para tu búsqueda.'}
          </div>
        )}

        {filtered.map(e => {
          const revEntry = revealed[e.id]
          return (
            <div key={e.id} className="cyber-card flex items-center gap-4 hover:border-blue-500/30 transition-all"
              style={{padding:'14px 18px'}}>
              <div className="rounded-lg p-2" style={{background:'#3B82F622',border:'1px solid #3B82F644',flexShrink:0}}>
                <MdLock size={18} color="#3B82F6"/>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-rajdhani font-semibold text-white truncate">{e.site}</p>
                <p className="text-xs text-gray-400 truncate">{e.username}</p>
              </div>
              <div className="flex items-center gap-1">
                {revEntry && (
                  <>
                    <span className="text-xs font-mono text-green-400 bg-green-400/10 px-3 py-1.5 rounded-lg mr-1 select-all">
                      {revEntry.password}
                    </span>
                    <button onClick={() => copy(revEntry.password, e.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-cyan-400/10 transition-colors"
                      title="Copiar">
                      {copied === e.id ? <MdCheck size={15} color="#10B981"/> : <MdContentCopy size={15}/>}
                    </button>
                    <button onClick={() => hidePassword(e.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 transition-colors"
                      title="Ocultar">
                      <MdVisibilityOff size={15}/>
                    </button>
                  </>
                )}
                {!revEntry && (
                  <button onClick={() => setRevealId(e.id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 transition-colors"
                    title="Revelar contraseña">
                    <MdVisibility size={15}/>
                  </button>
                )}
                <button onClick={() => del(e.id)}
                  className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  title="Eliminar">
                  <MdDelete size={15}/>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {showAdd && <AddModal onClose={() => setShowAdd(false)} onSaved={() => { setShowAdd(false); load() }}/>}
      {revealId && (
        <RevealModal
          entryId={revealId}
          onClose={() => setRevealId(null)}
          onRevealed={(pass) => handleRevealed(revealId, pass)}
        />
      )}
    </div>
  )
}
