import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
interface Props { data: Record<string, number> }
const TT = ({ active, payload, label }: any) => active && payload?.length ? <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-lg shadow-xl"><p className="text-slate-400 mb-0.5">{label}</p><p className="font-semibold text-indigo-300">₹{payload[0].value?.toLocaleString('en-IN')}</p></div> : null
export default function SalesChart({ data }: Props) {
  const chartData = Object.entries(data).map(([date, sales]) => ({ date, sales }))
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div><p className="section-title">Sales Trend</p><p className="text-sm font-bold text-slate-800">Last 7 Days</p></div>
        <span className="badge-info">Revenue</span>
      </div>
      {chartData.length === 0 ? <div className="text-center py-10 text-slate-300 text-sm">No data yet</div> :
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={chartData} barSize={26}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false}/>
          <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`}/>
          <Tooltip content={<TT />} cursor={{ fill: '#F1F5F9' }}/>
          <Bar dataKey="sales" fill="#4F46E5" radius={[4,4,0,0]}/>
        </BarChart>
      </ResponsiveContainer>}
    </div>
  )
}
