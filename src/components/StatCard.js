export default function StatCard({ title, value, icon, color = 'primary', subtitle }) {
  const colorMap = {
    primary: 'from-blue-500/20 to-blue-600/5 border-blue-500/20',
    success: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
    warning: 'from-amber-500/20 to-amber-600/5 border-amber-500/20',
    danger: 'from-red-500/20 to-red-600/5 border-red-500/20',
    purple: 'from-purple-500/20 to-purple-600/5 border-purple-500/20',
  }

  const iconColorMap = {
    primary: 'text-blue-400',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    danger: 'text-red-400',
    purple: 'text-purple-400',
  }

  return (
    <div className={`glass-card shimmer p-6 bg-gradient-to-br ${colorMap[color]} border`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted font-medium">{title}</p>
          <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`text-3xl ${iconColorMap[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}
