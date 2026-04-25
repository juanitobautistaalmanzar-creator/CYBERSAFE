import { useState } from 'react'
import { MdSettings, MdSecurity, MdPerson, MdSave } from 'react-icons/md'

export default function Settings() {
  const [saved, setSaved] = useState(false)

  const save = e => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-8 animate-fadein">
      <div className="mb-6">
        <h1 className="font-orbitron text-xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm font-rajdhani mt-1">Configure your CiberSafe account</p>
      </div>

      <div className="space-y-4 max-w-lg">
        {/* Profile */}
        <div className="cyber-card">
          <div className="flex items-center gap-2 mb-4">
            <MdPerson size={18} color="#3B82F6"/>
            <h3 className="font-orbitron text-sm font-semibold text-white">Profile</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 tracking-wider font-rajdhani">DISPLAY NAME</label>
              <input className="cyber-input" defaultValue="Alex Hacker" type="text"/>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 tracking-wider font-rajdhani">EMAIL</label>
              <input className="cyber-input" defaultValue="alex@cybersafe.io" type="email"/>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="cyber-card">
          <div className="flex items-center gap-2 mb-4">
            <MdSecurity size={18} color="#00E5FF"/>
            <h3 className="font-orbitron text-sm font-semibold text-white">Security</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 tracking-wider font-rajdhani">CURRENT PASSWORD</label>
              <input className="cyber-input" type="password" placeholder="••••••••"/>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1.5 tracking-wider font-rajdhani">NEW PASSWORD</label>
              <input className="cyber-input" type="password" placeholder="••••••••"/>
            </div>
          </div>
        </div>

        <button className="btn-primary flex items-center justify-center gap-2 text-xs" onClick={save}
          style={{padding:'12px 24px'}}>
          <MdSave size={16}/> {saved ? '✓ SAVED' : 'SAVE CHANGES'}
        </button>

        {saved && (
          <div className="px-4 py-3 rounded-lg text-sm badge-secure font-rajdhani animate-fadein">
            Settings saved successfully.
          </div>
        )}
      </div>
    </div>
  )
}
