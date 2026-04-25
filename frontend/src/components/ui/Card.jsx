export default function Card({ children, title, icon: Icon, iconColor = '#00E5FF', action, className = '', noPad = false }) {
  return (
    <div
      className={`cyber-card animate-fadein ${className}`}
      style={{ padding: noPad ? 0 : 20 }}
    >
      {(title || action) && (
        <div className="flex items-center justify-between mb-4" style={noPad ? { padding: '16px 20px 0' } : {}}>
          <div className="flex items-center gap-2">
            {Icon && (
              <div className="p-1.5 rounded-lg" style={{ background: `${iconColor}18`, border: `1px solid ${iconColor}33` }}>
                <Icon size={16} color={iconColor} />
              </div>
            )}
            {title && <h3 className="font-orbitron text-sm font-semibold text-white">{title}</h3>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
