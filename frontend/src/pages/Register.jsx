import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../services/auth'
import { MdShield, MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md'

function PasswordStrength({ password }) {
  if (!password) return null
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const labels = ['Muy débil', 'Débil', 'Regular', 'Buena', 'Fuerte']
  const colors = ['#EF4444', '#F97316', '#F59E0B', '#22C55E', '#10B981']
  const label = labels[score - 1] || 'Muy débil'
  const color = colors[score - 1] || '#EF4444'

  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="h-1 flex-1 rounded-full transition-all"
            style={{background: i <= score ? color : '#1E3A5F'}}/>
        ))}
      </div>
      <span className="text-xs font-rajdhani" style={{color}}>{label}</span>
    </div>
  )
}

export default function Register() {
  const [form, setForm] = useState({ email: '', password: '', master_password: '' })
  const [show, setShow] = useState({ password: false, master: false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handle = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (form.password === form.master_password) {
      setError('La contraseña de acceso y el master password no deben ser iguales')
      setLoading(false)
      return
    }

    try {
      await register(form)
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen cyber-grid flex items-center justify-center" style={{background:'#0A0F1F'}}>
      <div className="animate-fadein w-full max-w-sm px-6 py-8">
        <div className="flex flex-col items-center mb-8">
          <div className="animate-pulse-cyan rounded-2xl p-4 mb-4" style={{background:'rgba(0,229,255,0.08)',border:'1px solid #00E5FF44'}}>
            <img src="/src/Logo 1.png" alt="CiberSafe" style={{width: 80, height: 80, objectFit: 'contain'}} />
          </div>
          <h1 className="font-orbitron font-black text-2xl tracking-widest text-glow mb-1" style={{color:'#00E5FF'}}>CYBERSAFE</h1>
          <p className="text-gray-500 text-sm font-rajdhani">Create your secure account</p>
        </div>

        <div className="cyber-card">
          <h2 className="font-orbitron text-lg font-semibold text-white mb-6">Sign Up</h2>

          {error && (
            <div role="alert" className="mb-4 px-4 py-3 rounded-lg text-sm badge-vulnerable font-rajdhani">{error}</div>
          )}

          <form onSubmit={handle} className="space-y-4" noValidate>
            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-xs font-rajdhani text-gray-400 mb-1.5 tracking-wider">EMAIL</label>
              <div className="relative">
                <MdEmail size={16} color="#4B5563" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>
                <input id="reg-email" className="cyber-input" style={{paddingLeft:36}} type="email" placeholder="user@example.com"
                  autoComplete="email" value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-xs font-rajdhani text-gray-400 mb-1.5 tracking-wider">PASSWORD</label>
              <div className="relative">
                <MdLock size={16} color="#4B5563" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>
                <input id="reg-password" className="cyber-input" style={{paddingLeft:36,paddingRight:36}}
                  type={show.password ? 'text' : 'password'} placeholder="Min. 8 chars, mayúscula y número"
                  autoComplete="new-password" value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})} required />
                <button type="button" aria-label="toggle password"
                  onClick={() => setShow(s => ({...s, password: !s.password}))}
                  style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#4B5563'}}>
                  {show.password ? <MdVisibilityOff size={16}/> : <MdVisibility size={16}/>}
                </button>
              </div>
              <PasswordStrength password={form.password} />
            </div>

            {/* Master password */}
            <div>
              <label htmlFor="reg-master" className="block text-xs font-rajdhani text-gray-400 mb-1.5 tracking-wider">MASTER PASSWORD</label>
              <div className="relative">
                <MdLock size={16} color="#4B5563" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>
                <input id="reg-master" className="cyber-input" style={{paddingLeft:36,paddingRight:36}}
                  type={show.master ? 'text' : 'password'} placeholder="Para cifrar tu vault"
                  autoComplete="new-password" value={form.master_password}
                  onChange={e => setForm({...form, master_password: e.target.value})} required />
                <button type="button" aria-label="toggle master password"
                  onClick={() => setShow(s => ({...s, master: !s.master}))}
                  style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#4B5563'}}>
                  {show.master ? <MdVisibilityOff size={16}/> : <MdVisibility size={16}/>}
                </button>
              </div>
              <PasswordStrength password={form.master_password} />
            </div>

            <div className="px-3 py-2 rounded-lg border font-rajdhani text-xs" style={{background:'rgba(245,158,11,0.05)',borderColor:'rgba(245,158,11,0.2)',color:'#F59E0B'}}>
              ⚠ El master password cifra tu vault. Si lo pierdes, no hay recuperación posible.
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5 font-rajdhani">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
