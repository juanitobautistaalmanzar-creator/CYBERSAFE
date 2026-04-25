export default function Button({ children, variant = 'primary', size = 'md', onClick, disabled, type = 'button', fullWidth = false, icon }) {
  const base = 'inline-flex items-center justify-center gap-2 font-orbitron font-semibold tracking-wider transition-all duration-200 rounded-lg cursor-pointer border-none'

  const variants = {
    primary:  'text-white',
    secondary:'text-gray-300',
    danger:   'text-red-400',
    ghost:    'text-gray-400',
    cyan:     'text-black',
  }

  const sizes = {
    sm: { fontSize: 11, padding: '7px 14px' },
    md: { fontSize: 13, padding: '11px 20px' },
    lg: { fontSize: 14, padding: '13px 28px' },
  }

  const backgrounds = {
    primary:  'linear-gradient(135deg,#3B82F6,#1D4ED8)',
    secondary:'transparent',
    danger:   'rgba(239,68,68,0.1)',
    ghost:    'transparent',
    cyan:     'linear-gradient(135deg,#00E5FF,#0099BB)',
  }

  const borders = {
    primary:  'none',
    secondary:'1px solid #1E3A5F',
    danger:   '1px solid rgba(239,68,68,0.3)',
    ghost:    'none',
    cyan:     'none',
  }

  const hovers = {
    primary:  { background:'linear-gradient(135deg,#60A5FA,#3B82F6)', boxShadow:'0 0 20px #3B82F655' },
    secondary:{ background:'rgba(255,255,255,0.05)' },
    danger:   { background:'rgba(239,68,68,0.2)' },
    ghost:    { background:'rgba(255,255,255,0.05)' },
    cyan:     { background:'linear-gradient(135deg,#33EEFF,#00E5FF)', boxShadow:'0 0 20px #00E5FF55' },
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]}`}
      style={{
        background: backgrounds[variant],
        border: borders[variant],
        fontSize: sizes[size].fontSize,
        padding: sizes[size].padding,
        width: fullWidth ? '100%' : 'auto',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: '1px',
      }}
      onMouseEnter={e => { if (!disabled) Object.assign(e.target.style, hovers[variant]) }}
      onMouseLeave={e => { if (!disabled) Object.assign(e.target.style, { background: backgrounds[variant], boxShadow: 'none' }) }}
    >
      {icon && icon}
      {children}
    </button>
  )
}
