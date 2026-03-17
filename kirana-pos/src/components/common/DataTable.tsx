interface Column { key: string; label: string; render?: (row: any) => React.ReactNode }
interface Props { columns: Column[]; data: any[]; loading?: boolean; emptyMsg?: string }
export default function DataTable({ columns, data, loading, emptyMsg = 'No records found' }: Props) {
  if (loading) return <div className="bg-white rounded-xl border border-slate-200 p-12 text-center"><div className="w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"/><p className="text-slate-400 text-sm">Loading...</p></div>
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-100">{columns.map(c => <th key={c.key} className="table-header">{c.label}</th>)}</tr></thead>
          <tbody>
            {data.length === 0
              ? <tr><td colSpan={columns.length} className="text-center py-12 text-slate-300"><div className="text-3xl mb-2">📭</div><p>{emptyMsg}</p></td></tr>
              : data.map((row, i) => <tr key={row._id || i} className="hover:bg-slate-50/60 transition-colors">{columns.map(c => <td key={c.key} className="table-cell">{c.render ? c.render(row) : row[c.key] ?? '—'}</td>)}</tr>)
            }
          </tbody>
        </table>
      </div>
      {data.length > 0 && <div className="px-4 py-2 border-t border-slate-50 bg-slate-50/50"><p className="text-xs text-slate-400">{data.length} record{data.length !== 1 ? 's' : ''}</p></div>}
    </div>
  )
}
