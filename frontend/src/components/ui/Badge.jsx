const VARIANTS = {
  secure:     { bg: '#10B98122', color: '#10B981', border: '#10B98144', label: 'Secure' },
  risk:       { bg: '#F59E0B22', color: '#F59E0B', border: '#F59E0B44', label: 'At Risk' },
  vulnerable: { bg: '#EF444422', color: '#EF4444', border: '#EF444444', label: 'Vulnerable' },
  info:       { bg: '#3B82F622', color: '#3B82F6', border: '#3B82F644', label: 'Info' },
  cyan:       { bg: '#00E5FF15', color: '#00E5FF', border: '#00E5FF33', label: '' },
  gray:       { bg: '#6B728022', color: '#9CA3AF', border: '#6B728044', label: '' },
}

export default function Badge({ variant = 'info', children, dot = false }) {
  const v = VARIANTS[variant] || VARIANTS.info
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-rajdhani font-semibold px-2 py-0.5 rounded"
      style={{ background: v.bg, color: v.color, border: `1px solid ${v.border}` }}
    >
      {dot && (
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: v.color, display: 'inline-block', flexShrink: 0 }} />
      )}
      {children || v.label}
    </span>
  )
}
