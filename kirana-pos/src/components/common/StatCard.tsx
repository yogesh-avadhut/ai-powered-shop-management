interface Props { label: string; value: string | number; icon?: string; color?: string; sub?: string; trend?: string }
const p: Record<string, { bg: string; text: string; border: string }> = {
  indigo: { bg: '#EEF2FF', text: '#312E81', border: '#C7D2FE' },
  emerald: { bg: '#ECFDF5', text: '#064E3B', border: '#A7F3D0' },
  red: { bg: '#FEF2F2', text: '#7F1D1D', border: '#FECACA' },
  amber: { bg: '#FFFBEB', text: '#78350F', border: '#FDE68A' },
  blue: { bg: '#EFF6FF', text: '#1E3A8A', border: '#BFDBFE' },
}
export default function StatCard({ label, value, icon, color = 'indigo', sub, trend }: Props) {
  const c = p[color] || p.indigo
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
        {icon && <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base" style={{ background: c.bg, border: `1px solid ${c.border}` }}>{icon}</div>}
      </div>
      <p className="text-2xl font-bold" style={{ color: c.text }}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      {trend && <p className="text-xs font-semibold text-emerald-600 mt-1">{trend}</p>}
    </div>
  )
}
