interface Props { open: boolean; title?: string; message: string; onConfirm: () => void; onCancel: () => void; confirmLabel?: string; danger?: boolean }
export default function ConfirmDialog({ open, title = 'Confirm', message, onConfirm, onCancel, confirmLabel = 'Confirm', danger = false }: Props) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onCancel}/>
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-slate-200">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mx-auto mb-3 ${danger ? 'bg-red-50' : 'bg-indigo-50'}`}>{danger ? '🗑️' : '❓'}</div>
        <h3 className="text-sm font-bold text-slate-800 text-center mb-1">{title}</h3>
        <p className="text-slate-500 text-xs text-center mb-5">{message}</p>
        <div className="flex gap-3"><button onClick={onCancel} className="btn-secondary flex-1">Cancel</button><button onClick={onConfirm} className={`flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}>{confirmLabel}</button></div>
      </div>
    </div>
  )
}
