import { useEffect } from 'react'
import { MdClose } from 'react-icons/md'

export default function Modal({ open, onClose, title, children, width = 440 }) {
  // Cerrar con Escape
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100, backdropFilter:'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="animate-fadein"
        style={{ background:'#1F2937', border:'1px solid #3B82F644', borderRadius:14, width:'100%', maxWidth:width, maxHeight:'90vh', overflowY:'auto', margin:16 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom:'1px solid #1E3A5F' }}>
          <h3 className="font-orbitron text-sm font-semibold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
            style={{ background:'none', border:'none', cursor:'pointer' }}
          >
            <MdClose size={18} />
          </button>
        </div>
        {/* Body */}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}
