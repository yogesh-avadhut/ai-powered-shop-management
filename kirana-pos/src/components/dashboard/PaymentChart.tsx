import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
interface Props { data: Record<string, { jama: number; nave: number }> }
const TT = ({ active, payload, label }: any) => active && payload?.length ? <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-lg shadow-xl"><p className="text-slate-400 mb-1">{label}</p>{payload.map((p: any) => <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: ₹{p.value?.toLocaleString('en-IN')}</p>)}</div> : null
export default function PaymentChart({ data }: Props) {
  const chartData = Object.entries(data).map(([date, v]) => ({ date, Jama: v.jama, Nave: v.nave }))
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div><p className="section-title">Cash Flow</p><p className="text-sm font-bold text-slate-800">Jama vs Nave</p></div>
        <div className="flex gap-2"><span className="badge-active">Jama</span><span className="badge-deleted">Nave</span></div>
      </div>
      {chartData.length === 0 ? <div className="text-center py-10 text-slate-300 text-sm">No data yet</div> :
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={chartData} barSize={16}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
          <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`}/>
          <Tooltip content={<TT />} cursor={{ fill: '#F8FAFC' }}/>
          <Legend wrapperStyle={{ fontSize: '11px' }}/>
          <Bar dataKey="Jama" fill="#059669" radius={[3,3,0,0]}/>
          <Bar dataKey="Nave" fill="#DC2626" radius={[3,3,0,0]}/>
        </BarChart>
      </ResponsiveContainer>}
    </div>
  )
}
