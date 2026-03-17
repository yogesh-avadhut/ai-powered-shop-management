interface Props { title: string; subtitle?: string; action?: React.ReactNode; breadcrumb?: string }
export default function PageHeader({ title, subtitle, action, breadcrumb }: Props) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        {breadcrumb && <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wide">{breadcrumb}</p>}
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2 flex-shrink-0">{action}</div>}
    </div>
  )
}
