import { useState, useEffect } from 'react'
import { reportService } from '../services/report-service'
import { inventoryService } from '../services/inventory-service'
import { billingService } from '../services/billing-service'
import { aiService } from '../services/ai-service'
import StatCard from '../components/common/StatCard'
import SalesChart from '../components/dashboard/SalesChart'
import PaymentChart from '../components/dashboard/PaymentChart'
import StickyNotesBoard from '../components/dashboard/StickyNotesBoard'
import AIInsightCard from '../components/dashboard/AIInsightCard'
import MarketPriceCard from '../components/dashboard/MarketPriceCard'
import PageHeader from '../components/common/PageHeader'
import { useLang } from '../context/LanguageContext'

export default function Dashboard() {
  const { t } = useLang()
  const [kpi, setKpi] = useState<any>(null)
  const [lowStock, setLowStock] = useState<any[]>([])
  const [todayBills, setTodayBills] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([reportService.getDashboardKPI(), inventoryService.getLowStock(), billingService.getToday()])
      .then(([k, s, b]) => { setKpi(k.data.data); setLowStock(s.data.data || []); setTodayBills(b.data.data?.bills || []) })
      .catch(() => { }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-center"><div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" /><p className="text-slate-400 text-sm">Loading...</p></div></div>

  return (
    <div className="space-y-5">
      <PageHeader title={t('dashboard')} subtitle="New Gurukrupa Kirana Stores Barshi" breadcrumb={t('today')} />

      {/* Live Balance Banner */}
      <div className="rounded-xl p-4 flex items-center justify-between text-white"
        style={{ background: 'var(--sidebar-bg)', border: '1px solid var(--primary)' }}>
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{t('balance')}</p>
          <p className="text-3xl font-bold text-white">₹{(kpi?.currentBalance || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          <p className="text-slate-400 text-xs mt-1">{t('opening')}: ₹{(kpi?.todayOpening || 0).toLocaleString('en-IN')}</p>
        </div>
        <div className="text-right">
          <p className="text-emerald-400 text-sm font-semibold">↑ Jama: ₹{(kpi?.totalJamaToday || 0).toLocaleString('en-IN')}</p>
          <p className="text-red-400 text-sm font-semibold mt-1">↓ Nave: ₹{(kpi?.totalNaveToday || 0).toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label={t('totalSales')} value={`₹${(kpi?.todaySales || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} icon="₹" color="indigo" sub={`${kpi?.todayBillCount || 0} bills today`} />
        <StatCard label={t('totalBills')} value={kpi?.todayBillCount || 0} icon="🧾" color="blue" />
        <StatCard label={t('creditGiven')} value={`₹${(kpi?.todayCreditGiven || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} icon="📋" color="amber" />
        <StatCard label={t('lowStock')} value={lowStock.length} icon="⚠️" color={lowStock.length > 0 ? 'red' : 'emerald'} sub={lowStock.length > 0 ? 'Items need reorder' : 'All stocked'} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SalesChart data={kpi?.salesHistogram || {}} />
        <PaymentChart data={kpi?.paymentChart || {}} />
      </div>

      {/* AI Insight Cards */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-white text-xs">✦</div>
          <p className="text-sm font-bold text-slate-800">{t('aiInsights')}</p>

          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
            style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
            Powered by Claude AI
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <AIInsightCard title="Daily Summary" icon="📊" color="indigo" hint="Today's business overview" onGenerate={() => aiService.getDailySummary(kpi || {})} />
          <AIInsightCard title="Tomorrow's Prediction" icon="🔮" color="emerald" hint="Forecast based on last 7 days" onGenerate={() => aiService.getTomorrowPrediction(kpi?.salesHistogram || {})} />
          <AIInsightCard title="Stock Reorder Alert" icon="📦" color="amber" hint={`${lowStock.length} item${lowStock.length !== 1 ? 's' : ''} low`} onGenerate={() => aiService.getStockAlert(lowStock)} />
          <AIInsightCard title="Fraud Detection" icon="🛡️" color="red" hint="Scan today's bills" onGenerate={() => aiService.getFraudAlert(todayBills)} />
        </div>
      </div>

      {/* Market Price Board */}
      <MarketPriceCard />

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2"><StickyNotesBoard /></div>
        <div className="card">
          <p className="section-title">{t('lowStock')} Items</p>
          {lowStock.length === 0 ? <div className="text-center py-6"><p className="text-3xl mb-2">✅</p><p className="text-sm text-slate-400">All products well stocked</p></div>
            : <div className="space-y-2">{lowStock.slice(0, 6).map((p: any) => <div key={p._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"><div className="min-w-0"><p className="text-sm font-medium text-slate-700 truncate">{p.name}</p><p className="text-xs text-slate-400">{p.category}</p></div><div className="text-right flex-shrink-0 ml-2"><p className="text-sm font-bold text-red-600">{p.stock} {p.unit}</p><p className="text-xs text-slate-400">Min:{p.lowStockAlert}</p></div></div>)}</div>}
        </div>
      </div>
    </div>
  )
}
