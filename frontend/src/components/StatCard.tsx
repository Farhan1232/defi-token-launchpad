import { LucideIcon } from 'lucide-react'
import clsx from 'clsx'

interface StatCardProps {
  label: string
  value: string
  sub?: string
  icon: LucideIcon
  color?: 'blue' | 'purple' | 'green' | 'orange'
  trend?: string
}

const colorMap = {
  blue: 'from-primary-500/20 to-primary-500/5 border-primary-500/20 text-primary-400',
  purple: 'from-accent-500/20 to-accent-500/5 border-accent-500/20 text-accent-400',
  green: 'from-green-500/20 to-green-500/5 border-green-500/20 text-green-400',
  orange: 'from-orange-500/20 to-orange-500/5 border-orange-500/20 text-orange-400',
}

export default function StatCard({ label, value, sub, icon: Icon, color = 'blue', trend }: StatCardProps) {
  return (
    <div className={clsx(
      'card-shine rounded-2xl border p-6 bg-gradient-to-br',
      colorMap[color]
    )}>
      <div className="flex items-start justify-between mb-4">
        <div className={clsx('p-2 rounded-xl bg-gradient-to-br', colorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className="text-xs text-green-400 bg-green-400/10 rounded-full px-2 py-1">{trend}</span>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-white/50">{label}</div>
      {sub && <div className="text-xs text-white/30 mt-1">{sub}</div>}
    </div>
  )
}
