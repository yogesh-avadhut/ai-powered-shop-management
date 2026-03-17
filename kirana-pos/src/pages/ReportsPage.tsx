import { useState, useEffect } from 'react'
import { reportService } from '../services/report-service'
import PageHeader from '../components/common/PageHeader'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

export default function ReportsPage() {
  const { t } = useLang()
  const [daily, setDaily] = useState<any>(null)
  const [range, setRange] = useState<any[]>([])
  const [dateFrom, setDateFrom] = useState(()=>{const d=new Date();d.setDate(d.getDate()-7);return d.toISOString().split('T')[0]})
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0])

  useEffect(()=>{loadToday();loadRange()},[])
  const loadToday = async () => { try { const r = await reportService.getDaily(); setDaily(r.data.data) } catch {} }
  const loadRange = async () => { try { const r = await reportService.getByRange(dateFrom,dateTo); setRange(r.data.data) } catch {toast.error('Failed')} }
  const generateDaily = async () => { try { await reportService.generateDaily(); toast.success('Report generated!'); loadToday() } catch { toast.error('Failed') } }

  const chartData = range.map(r=>({ date:new Date(r.date).toLocaleDateString('en-IN',{month:'short',day:'numeric'}), Sales:r.totalSales, Cash:r.totalCash, Credit:r.totalCredit }))
  const stats = [
    { label:t('totalSales'), value:`₹${(daily?.totalSales||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`, bg:'bg-indigo-50 border-indigo-200 text-indigo-700' },
    { label:t('totalBills'), value:daily?.totalBills||0, bg:'bg-blue-50 border-blue-200 text-blue-700' },
    { label:'Cash Collected', value:`₹${(daily?.totalCash||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`, bg:'bg-emerald-50 border-emerald-200 text-emerald-700' },
    { label:t('creditGiven'), value:`₹${(daily?.totalCredit||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`, bg:'bg-amber-50 border-amber-200 text-amber-700' },
    { label:'Opening Balance', value:`₹${(daily?.openingBalance||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`, bg:'bg-slate-50 border-slate-200 text-slate-700' },
    { label:'Closing Balance', value:`₹${(daily?.closingBalance||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`, bg:'bg-purple-50 border-purple-200 text-purple-700' },
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('reports')} subtitle="Daily summaries and analytics" breadcrumb="Operations" action={<button onClick={generateDaily} className="btn-primary">↻ Generate Today's Report</button>}/>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">{stats.map(({label,value,bg})=><div key={label} className={`border rounded-xl p-4 ${bg}`}><p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{label}</p><p className="text-2xl font-bold">{value}</p></div>)}</div>
      {daily?.topProducts?.length>0&&<div className="card"><p className="section-title">🏆 Top Products Today</p><div className="grid grid-cols-2 lg:grid-cols-5 gap-3">{daily.topProducts.map((p:any,i:number)=><div key={i} className="border border-slate-200 rounded-xl p-3 hover:border-indigo-300 transition-colors"><span className={`text-xs font-bold px-1.5 py-0.5 rounded text-white ${i===0?'bg-amber-500':i===1?'bg-slate-400':'bg-amber-700'}`}>#{i+1}</span><p className="text-sm font-semibold text-slate-800 truncate mt-1">{p.productName}</p><p className="text-xs text-slate-400">Qty: {p.qtySold}</p><p className="text-sm font-bold text-indigo-600 mt-1">₹{p.revenue?.toLocaleString('en-IN',{maximumFractionDigits:0})}</p></div>)}</div></div>}
      <div className="card">
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <div className="flex-1"><p className="section-title">Sales Analytics</p><p className="text-sm font-bold text-slate-800">Range Report</p></div>
          <div className="flex items-center gap-2 flex-wrap"><input type="date" className="input w-36 text-xs" value={dateFrom} onChange={e=>setDateFrom(e.target.value)}/><span className="text-slate-400">→</span><input type="date" className="input w-36 text-xs" value={dateTo} onChange={e=>setDateTo(e.target.value)}/><button onClick={loadRange} className="btn-primary text-xs px-3 py-1.5">Load</button></div>
        </div>
        {chartData.length>0?<ResponsiveContainer width="100%" height={220}><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/><XAxis dataKey="date" tick={{fontSize:10,fill:'#94A3B8'}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:10,fill:'#94A3B8'}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v}`}/><Tooltip formatter={(v:any)=>`₹${v?.toLocaleString('en-IN')}`}/><Legend wrapperStyle={{fontSize:'11px'}}/><Line type="monotone" dataKey="Sales" stroke="#4F46E5" strokeWidth={2} dot={false}/><Line type="monotone" dataKey="Cash" stroke="#059669" strokeWidth={2} dot={false}/><Line type="monotone" dataKey="Credit" stroke="#D97706" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer>:<div className="text-center py-12 text-slate-300"><p className="text-3xl mb-2">📊</p><p className="text-sm">Select a date range and click Load</p></div>}
      </div>
      {daily?.aiInsights&&<div className="rounded-xl p-5 border border-indigo-800/30" style={{background:'linear-gradient(135deg,#1E293B 0%,#0F172A 100%)'}}><div className="flex items-center gap-2 mb-2"><span className="text-indigo-400 font-bold text-sm">✦ AI</span><span className="text-white text-sm font-semibold">Daily Insight</span></div><p className="text-slate-300 text-sm leading-relaxed">{daily.aiInsights}</p></div>}
    </div>
  )
}
