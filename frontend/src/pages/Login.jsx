import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../services/auth'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdShield } from 'react-icons/md'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handle = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await login(form)
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
      if (data.email) localStorage.setItem('user_email', data.email)
      navigate('/')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Credenciales inválidas'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen cyber-grid flex items-center justify-center" style={{background:'#0A0F1F'}}>
      <div style={{position:'fixed',top:'20%',left:'30%',width:400,height:400,background:'radial-gradient(circle,#3B82F611,transparent 70%)',pointerEvents:'none'}}/>
      <div style={{position:'fixed',bottom:'20%',right:'25%',width:300,height:300,background:'radial-gradient(circle,#00E5FF08,transparent 70%)',pointerEvents:'none'}}/>

      <div className="animate-fadein w-full max-w-sm px-6">
        <div className="flex flex-col items-center mb-8">
          <div className="animate-pulse-cyan rounded-2xl p-4 mb-4" style={{background:'rgba(0,229,255,0.08)',border:'1px solid #00E5FF44'}}>
            <img src="/src/logo 1.png" alt="CiberSafe" style={{width: 80, height: 80, objectFit: 'contain'}} />
          </div>
          <h1 className="font-orbitron font-black text-2xl tracking-widest text-glow mb-1" style={{color:'#00E5FF'}}>
            CYBERSAFE
          </h1>
          <p className="text-gray-500 text-sm font-rajdhani">Secure Password Manager</p>
        </div>

        <div className="cyber-card" style={{border:'1px solid #1E3A5F'}}>
          <h2 className="font-orbitron text-lg font-semibold text-white mb-6">Login</h2>

          {error && (
            <div role="alert" className="mb-4 px-4 py-3 rounded-lg text-sm font-rajdhani badge-vulnerable">
              {error}
            </div>
          )}

          <form onSubmit={handle} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="block text-xs font-rajdhani text-gray-400 mb-1.5 tracking-wider">
                EMAIL ADDRESS
              </label>
              <div className="relative">
                <MdEmail size={16} color="#4B5563" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>
                <input
                  id="email"
                  className="cyber-input"
                  style={{paddingLeft:36}}
                  type="email"
                  placeholder="user@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="password" className="text-xs font-rajdhani text-gray-400 tracking-wider">PASSWORD</label>
              </div>
              <div className="relative">
                <MdLock size={16} color="#4B5563" style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>
                <input
                  id="password"
                  className="cyber-input"
                  style={{paddingLeft:36,paddingRight:36}}
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  required
                />
                <button
                  type="button"
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setShowPass(!showPass)}
                  style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#4B5563'}}
                >
                  {showPass ? <MdVisibilityOff size={16}/> : <MdVisibility size={16}/>}
                </button>
              </div>
            </div>

            <button className="btn-primary mt-2" type="submit" disabled={loading}>
              {loading ? 'AUTHENTICATING...' : 'LOGIN'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5 font-rajdhani">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
