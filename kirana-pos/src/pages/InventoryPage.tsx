import { useState, useEffect } from 'react'
import { inventoryService } from '../services/inventory-service'
import { aiService } from '../services/ai-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import AIInsightCard from '../components/dashboard/AIInsightCard'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

export default function InventoryPage() {
  const { t } = useLang()
  const [overview, setOverview] = useState<any>(null)
  const [predictions, setPredictions] = useState<any[]>([])
  const [profitData, setProfitData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [predLoading, setPredLoading] = useState(false)
  const [profitLoading, setProfitLoading] = useState(false)
  const [tab, setTab] = useState<'overview'|'prediction'|'profit'>('overview')
  const [showAdjust, setShowAdjust] = useState(false)
  const [adjustForm, setAdjustForm] = useState({ productId: '', qty: 0, reason: '' })
  // Stock Card
  const [stockCard, setStockCard] = useState<any>(null)
  const [stockCardLoading, setStockCardLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)

  const load = async () => { setLoading(true); try { const r = await inventoryService.getOverview(); setOverview(r.data.data) } catch {} finally { setLoading(false) } }
  const loadPred = async () => { setPredLoading(true); try { const r = await inventoryService.getSmartPrediction(); setPredictions(r.data.data) } catch {} finally { setPredLoading(false) } }
  const loadProfit = async () => { setProfitLoading(true); try { const r = await inventoryService.getProfitAnalysis(); setProfitData(r.data.data) } catch {} finally { setProfitLoading(false) } }

  useEffect(() => { load() }, [])
  useEffect(() => { if (tab === 'prediction') loadPred(); if (tab === 'profit') loadProfit() }, [tab])

  const openStockCard = async (product: any) => {
    setSelectedProduct(product); setStockCardLoading(true); setStockCard(null)
    try { const r = await inventoryService.getStockCard(product._id); setStockCard(r.data.data) }
    catch { toast.error('Failed to load stock card') }
    finally { setStockCardLoading(false) }
  }

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await inventoryService.adjustStock(adjustForm); toast.success('Stock adjusted!'); setShowAdjust(false); setAdjustForm({ productId: '', qty: 0, reason: '' }); load() }
    catch { toast.error('Failed') }
  }

  const overviewCols = [
    { key: 'name', label: 'Product', render: (r: any) => <span className="font-semibold text-slate-800">{r.name}</span> },
    { key: 'category', label: 'Category', render: (r: any) => r.category ? <span className="badge-info">{r.category}</span> : '—' },
    { key: 'stock', label: 'Stock', render: (r: any) => <span className={`font-bold ${r.stock <= r.lowStockAlert ? 'text-red-600' : 'text-emerald-600'}`}>{r.stock} {r.unit}</span> },
    { key: 'purchasePrice', label: 'Buy ₹', render: (r: any) => `₹${r.purchasePrice}` },
    { key: 'sellingPrice', label: 'Sell ₹', render: (r: any) => `₹${r.sellingPrice}` },
    { key: 'margin', label: 'Margin', render: (r: any) => { const m = r.sellingPrice - r.purchasePrice; const pct = r.purchasePrice > 0 ? Math.round((m/r.purchasePrice)*100) : 0; return <span className={`font-semibold ${pct > 20 ? 'text-emerald-600' : pct > 10 ? 'text-amber-600' : 'text-red-500'}`}>₹{m} ({pct}%)</span> } },
    { key: 'stockCard', label: '', render: (r: any) => <button onClick={() => openStockCard(r)} className="text-indigo-600 hover:underline text-xs font-medium">📊 Stock Card</button> }
  ]

  const predCols = [
    { key: 'productName', label: 'Product', render: (r: any) => <span className="font-semibold text-slate-800">{r.productName}</span> },
    { key: 'currentStock', label: 'Stock' },
    { key: 'soldIn7Days', label: 'Sold 7d' },
    { key: 'avgDailySales', label: 'Avg/Day' },
    { key: 'daysOfStockLeft', label: 'Days Left', render: (r: any) => <span className={`font-bold ${r.daysOfStockLeft < 3 ? 'text-red-600' : r.daysOfStockLeft < 7 ? 'text-amber-600' : 'text-slate-500'}`}>{r.daysOfStockLeft === 999 ? '∞' : `${r.daysOfStockLeft}d`}</span> },
    { key: 'category', label: 'Alert', render: (r: any) => <span className={r.category === 'critical' ? 'badge-deleted' : r.category === 'low' ? 'badge-warning' : 'badge-active'}>{r.category}</span> },
    { key: 'suggestedOrderQty', label: 'Suggestion', render: (r: any) => r.suggestedOrderQty > 0 ? <span className="badge-info">Order {r.suggestedOrderQty}</span> : '—' }
  ]

  const profitCols = [
    { key: 'name', label: 'Product', render: (r: any) => <span className="font-semibold text-slate-800">{r.name}</span> },
    { key: 'purchasePrice', label: 'Cost', render: (r: any) => `₹${r.purchasePrice}` },
    { key: 'sellingPrice', label: 'Sell', render: (r: any) => `₹${r.sellingPrice}` },
    { key: 'margin', label: 'Margin ₹', render: (r: any) => <span className={r.margin > 0 ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>₹{r.margin}</span> },
    { key: 'marginPercent', label: 'Margin %', render: (r: any) => <span className={`font-bold text-sm ${r.marginPercent > 20 ? 'text-emerald-600' : r.marginPercent > 10 ? 'text-amber-600' : 'text-red-500'}`}>{r.marginPercent}%</span> },
    { key: 'stockValue', label: 'Stock Value', render: (r: any) => `₹${r.stockValue?.toLocaleString('en-IN')}` },
    { key: 'potentialRevenue', label: 'Potential Rev.', render: (r: any) => <span className="text-indigo-700 font-semibold">₹{r.potentialRevenue?.toLocaleString('en-IN')}</span> }
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('inventory')} subtitle="Stock levels, ledger, AI predictions & profit analysis" breadcrumb="Operations"
        action={<button onClick={() => setShowAdjust(true)} className="btn-primary">+ Adjust Stock</button>} />

      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Products', value: overview.totalProducts, bg: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
            { label: 'Stock Value', value: `₹${overview.totalStockValue?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, bg: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
            { label: 'Low Stock Items', value: overview.lowStockCount, bg: overview.lowStockCount > 0 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-50 border-slate-200 text-slate-600' },
            { label: 'Potential Profit', value: `₹${overview.potentialProfit?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, bg: 'bg-amber-50 border-amber-200 text-amber-700' },
          ].map(({ label, value, bg }) => (
            <div key={label} className={`border rounded-xl p-4 ${bg}`}><p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{label}</p><p className="text-2xl font-bold">{value}</p></div>
          ))}
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {[['overview','📦 Stock Overview'],['prediction','🤖 AI Reorder Prediction'],['profit','📈 Profit Analysis']].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${tab === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>{label}</button>
        ))}
      </div>

      {tab === 'overview' && <DataTable columns={overviewCols} data={overview?.products || []} loading={loading} emptyMsg="No products found" />}
      {tab === 'prediction' && (
        <div>
          <div className="rounded-xl p-4 border border-indigo-800/30 mb-4" style={{ background: 'linear-gradient(135deg,#1E293B 0%,#0F172A 100%)' }}>
            <div className="flex items-center gap-2 mb-1"><span className="text-indigo-400 font-bold text-sm">✦ AI</span><span className="text-white text-sm font-semibold">Smart Stock Prediction</span></div>
            <p className="text-slate-400 text-xs">Based on last 7 days sales velocity. Products needing reorder shown below.</p>
          </div>
          <DataTable columns={predCols} data={predictions} loading={predLoading} emptyMsg="✅ All products have sufficient stock" />
        </div>
      )}
      {tab === 'profit' && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <AIInsightCard title="Stock AI Analysis" icon="🔬" color="indigo" hint="Fast/slow movers, dead stock detection" onGenerate={() => aiService.getStockProductAnalysis(overview?.products?.[0] || {}, [])} />
            <AIInsightCard title="Profit Optimization" icon="📈" color="emerald" hint="Price suggestions & margin analysis" onGenerate={() => aiService.getStockAlert(overview?.lowStockProducts || [])} />
            <AIInsightCard title="Reorder Advisory" icon="📦" color="amber" hint="Smart reorder recommendations" onGenerate={() => aiService.getStockAlert(overview?.lowStockProducts || [])} />
          </div>
          <DataTable columns={profitCols} data={profitData} loading={profitLoading} emptyMsg="No profit data" />
        </div>
      )}

      {/* Stock Card Modal */}
      <Modal open={!!selectedProduct} onClose={() => { setSelectedProduct(null); setStockCard(null) }} title={`Stock Card: ${selectedProduct?.name || ''}`} size="xl">
        {stockCardLoading && <div className="text-center py-10"><div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"/><p className="text-slate-400 text-sm">Loading stock card...</p></div>}
        {stockCard && !stockCardLoading && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Current Stock', value: `${stockCard.product.stock} ${stockCard.product.unit}`, color: 'text-indigo-700' },
                { label: 'Total IN', value: `+${stockCard.totalIn}`, color: 'text-emerald-600' },
                { label: 'Total OUT', value: `-${stockCard.totalOut}`, color: 'text-red-600' },
                { label: 'Avg Daily Sales', value: `${stockCard.avgDailySales}/day`, color: 'text-slate-700' },
                { label: 'Days of Stock Left', value: stockCard.daysOfStockLeft === 999 ? '∞' : `${stockCard.daysOfStockLeft} days`, color: stockCard.daysOfStockLeft < 7 ? 'text-red-600' : 'text-emerald-600' },
                { label: 'Reorder Needed', value: stockCard.reorderSuggested ? '⚠️ Yes' : '✅ No', color: stockCard.reorderSuggested ? 'text-red-600' : 'text-emerald-600' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium mb-1">{label}</p>
                  <p className={`text-lg font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            {/* AI Analysis for this product */}
            <AIInsightCard title={`AI Analysis: ${stockCard.product.name}`} icon="🤖" color="indigo" hint="Sales velocity, profitability, reorder advice" onGenerate={() => aiService.getStockProductAnalysis(stockCard.product, stockCard.ledger)} />

            {/* Ledger */}
            <div>
              <p className="section-title">Stock Ledger</p>
              <div className="overflow-y-auto max-h-64 rounded-xl border border-slate-200">
                <table className="w-full text-xs">
                  <thead><tr className="bg-slate-50 border-b border-slate-200"><th className="table-header">Date</th><th className="table-header">Type</th><th className="table-header text-right">Qty</th><th className="table-header text-right">Balance</th><th className="table-header">Ref</th><th className="table-header">Reason</th></tr></thead>
                  <tbody>
                    {stockCard.ledger.map((entry: any, i: number) => (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="table-cell text-xs">{new Date(entry.createdAt).toLocaleDateString('en-IN')}</td>
                        <td className="table-cell"><span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${entry.type === 'purchase' ? 'bg-emerald-50 text-emerald-700' : entry.type === 'sale' ? 'bg-red-50 text-red-700' : entry.type === 'return' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>{entry.type}</span></td>
                        <td className={`table-cell text-right font-bold ${entry.quantity > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{entry.quantity > 0 ? '+' : ''}{entry.quantity}</td>
                        <td className="table-cell text-right font-semibold text-slate-800">{entry.balanceAfter}</td>
                        <td className="table-cell text-xs text-slate-400">{entry.refId}</td>
                        <td className="table-cell text-xs text-slate-400">{entry.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Adjust Stock Modal */}
      <Modal open={showAdjust} onClose={() => setShowAdjust(false)} title="Manual Stock Adjustment">
        <form onSubmit={handleAdjust} className="space-y-3">
          <div><label className="label">Product ID</label><input required className="input" value={adjustForm.productId} onChange={e => setAdjustForm({ ...adjustForm, productId: e.target.value })} placeholder="Paste product _id..." /></div>
          <div><label className="label">Quantity (use − to reduce)</label><input type="number" className="input" value={adjustForm.qty} onChange={e => setAdjustForm({ ...adjustForm, qty: Number(e.target.value) })} /></div>
          <div><label className="label">Reason</label><input required className="input" value={adjustForm.reason} onChange={e => setAdjustForm({ ...adjustForm, reason: e.target.value })} placeholder="e.g. New stock, Damaged, Physical count..." /></div>
          <div className="flex gap-3"><button type="button" onClick={() => setShowAdjust(false)} className="btn-secondary flex-1">Cancel</button><button type="submit" className="btn-primary flex-1">Adjust Stock</button></div>
        </form>
      </Modal>
    </div>
  )
}
