import { useState, useEffect, useRef } from 'react'
import { billingService } from '../services/billing-service'
import { productService } from '../services/product-service'
import { customerService } from '../services/customer-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import toast from 'react-hot-toast'
import { useReactToPrint } from 'react-to-print'
import { useLang } from '../context/LanguageContext'

const SHOP = 'New Gurukrupa Kirana Stores Barshi'

export default function BillingPage() {
  const { t } = useLang()
  const [tab, setTab] = useState<'list'|'create'>('list')
  const [bills, setBills] = useState<any[]>([]); const [products, setProducts] = useState<any[]>([]); const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false); const [search, setSearch] = useState(''); const [filterPay, setFilterPay] = useState('')
  const [viewBill, setViewBill] = useState<any>(null)
  const [cart, setCart] = useState<any[]>([]); const [selCustomer, setSelCustomer] = useState<any>(null)
  const [cashAmt, setCashAmt] = useState(0); const [creditAmt, setCreditAmt] = useState(0); const [onlineAmt, setOnlineAmt] = useState(0)
  const [note, setNote] = useState(''); const [barcode, setBarcode] = useState(''); const [submitting, setSubmitting] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)
  const handlePrint = useReactToPrint({ content: () => printRef.current })

  const loadBills = async () => { setLoading(true); try { const r = await billingService.getAll({ search, paymentType: filterPay }); setBills(r.data.data) } catch {} finally { setLoading(false) } }
  useEffect(() => { loadBills() }, [search, filterPay])
  useEffect(() => { productService.getAll().then(r => setProducts(r.data.data)); customerService.getAll().then(r => setCustomers(r.data.data)) }, [])

  const subtotal = cart.reduce((s, i) => s + i.totalPrice, 0)
  const grandTotal = subtotal

  const addProduct = (p: any) => {
    const ex = cart.find(i => i.productId === p._id)
    if (ex) setCart(cart.map(i => i.productId === p._id ? { ...i, quantity: i.quantity + 1, totalPrice: (i.quantity + 1) * i.sellingPrice } : i))
    else setCart([...cart, { productId: p._id, productName: p.name, unit: p.unit, quantity: 1, sellingPrice: p.sellingPrice, discountPercent: 0, discountAmount: 0, taxPercent: p.taxPercent, taxAmount: 0, totalPrice: p.sellingPrice }])
    toast.success(p.name, { duration: 600 })
  }

  const searchBarcode = () => { const p = products.find(x => x.barcode === barcode || x.name.toLowerCase().includes(barcode.toLowerCase())); if (!p) { toast.error('Not found'); return } addProduct(p); setBarcode('') }

  const submit = async () => {
    if (cart.length === 0) { toast.error('Add items first'); return }
    setSubmitting(true)
    try {
      const paymentType = cashAmt > 0 && (creditAmt > 0 || onlineAmt > 0) ? 'mixed' : creditAmt > 0 ? 'credit' : onlineAmt > 0 ? 'online' : 'cash'
      const paymentStatus = creditAmt > 0 ? (cashAmt > 0 || onlineAmt > 0 ? 'partial' : 'credit') : 'paid'
      await billingService.create({ customerId: selCustomer?._id, customerName: selCustomer?.name || 'Walk-in Customer', customerMobile: selCustomer?.mobile || '', items: cart, subtotal, totalDiscount: 0, totalTax: 0, grandTotal, cashAmount: cashAmt, creditAmount: creditAmt, onlineAmount: onlineAmt, paymentType, paymentStatus, note })
      toast.success('Bill created!')
      setCart([]); setSelCustomer(null); setCashAmt(0); setCreditAmt(0); setOnlineAmt(0); setNote(''); setTab('list'); loadBills()
    } catch { toast.error('Failed') }
    finally { setSubmitting(false) }
  }

  const cols = [
    { key: 'billNumber', label: 'Bill No.', render: (r: any) => <span className="font-mono text-xs font-semibold text-indigo-700">{r.billNumber}</span> },
    { key: 'createdAt', label: t('date'), render: (r: any) => new Date(r.createdAt).toLocaleDateString('en-IN') },
    { key: 'customerName', label: t('customer') },
    { key: 'grandTotal', label: 'Total', render: (r: any) => <span className="font-bold text-slate-800">₹{r.grandTotal?.toLocaleString('en-IN')}</span> },
    { key: 'paymentType', label: 'Type', render: (r: any) => <span className="badge-info capitalize">{r.paymentType}</span> },
    { key: 'paymentStatus', label: t('status'), render: (r: any) => <span className={r.paymentStatus === 'paid' ? 'badge-active' : r.paymentStatus === 'partial' ? 'badge-warning' : 'badge-deleted'}>{r.paymentStatus}</span> },
    { key: 'actions', label: '', render: (r: any) => <div className="flex gap-2"><button onClick={() => setViewBill(r)} className="text-indigo-600 hover:underline text-xs">View</button><button onClick={async () => { await billingService.softDelete(r._id); toast.success('Deleted'); loadBills() }} className="text-red-400 hover:underline text-xs">Delete</button></div> }
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('billing')} subtitle="Generate and manage bills" breadcrumb="Main Menu"
        action={<div className="flex gap-2"><button onClick={() => setTab('list')} className={tab === 'list' ? 'btn-primary' : 'btn-secondary'}>All Bills</button><button onClick={() => setTab('create')} className={tab === 'create' ? 'btn-primary' : 'btn-secondary'}>+ {t('newBill')}</button></div>} />

      {tab === 'list' && (<><div className="flex gap-3"><input className="input max-w-xs" placeholder="Search bill / customer..." value={search} onChange={e => setSearch(e.target.value)}/><select className="input max-w-44" value={filterPay} onChange={e => setFilterPay(e.target.value)}><option value="">All Types</option>{['cash','credit','online','mixed'].map(x => <option key={x} value={x}>{x}</option>)}</select></div><DataTable columns={cols} data={bills} loading={loading}/></>)}

      {tab === 'create' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 space-y-4">
            <div className="card"><p className="section-title">Barcode / Search</p><div className="flex gap-2"><input className="input flex-1" placeholder="Scan barcode or type product name..." value={barcode} onChange={e => setBarcode(e.target.value)} onKeyDown={e => e.key === 'Enter' && searchBarcode()} autoFocus/><button onClick={searchBarcode} className="btn-primary">Add</button></div></div>
            <div className="card"><p className="section-title">Products ({products.length})</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-52 overflow-y-auto pr-1">
                {products.map(p => <button key={p._id} onClick={() => addProduct(p)} className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-left hover:border-indigo-400 hover:bg-indigo-50 transition-all"><div className="text-xs text-slate-400 font-mono">#{p.listNumber}</div><div className="text-xs font-semibold text-slate-800 truncate">{p.name}</div><div className="text-xs text-indigo-700 font-bold mt-0.5">₹{p.sellingPrice}</div></button>)}
              </div>
            </div>
            {cart.length > 0 && <div className="card"><p className="section-title">Cart — {cart.length} items</p>
              <table className="w-full text-sm"><thead><tr className="border-b border-slate-100 text-xs text-slate-500 font-semibold"><th className="text-left py-2">Product</th><th className="text-center">Qty</th><th className="text-right">₹</th><th className="text-right">Total</th><th></th></tr></thead>
                <tbody>{cart.map(i => <tr key={i.productId} className="border-b border-slate-50"><td className="py-2 font-medium text-slate-800">{i.productName} <span className="text-slate-400 text-xs">{i.unit}</span></td><td className="text-center py-2"><input type="number" min={1} value={i.quantity} onChange={e => { const q = Number(e.target.value); if (q <= 0) setCart(cart.filter(x => x.productId !== i.productId)); else setCart(cart.map(x => x.productId === i.productId ? { ...x, quantity: q, totalPrice: q * x.sellingPrice } : x)) }} className="w-14 border border-slate-200 rounded text-center text-sm px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"/></td><td className="text-right py-2 text-slate-500">₹{i.sellingPrice}</td><td className="text-right py-2 font-semibold">₹{i.totalPrice.toFixed(2)}</td><td className="text-right py-2"><button onClick={() => setCart(cart.filter(x => x.productId !== i.productId))} className="text-slate-300 hover:text-red-500 font-bold text-lg">×</button></td></tr>)}</tbody>
              </table></div>}
          </div>
          <div className="space-y-4">
            <div className="card"><p className="section-title">{t('customer')}</p>
              <select className="input" value={selCustomer?._id || ''} onChange={e => setSelCustomer(customers.find(c => c._id === e.target.value) || null)}>
                <option value="">Walk-in Customer</option>{customers.map(c => <option key={c._id} value={c._id}>{c.name} — {c.mobile}</option>)}
              </select>
              {selCustomer?.pendingBalance > 0 && <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-700">⚠️ Pending: ₹{selCustomer.pendingBalance}</div>}
            </div>
            <div className="card"><p className="section-title">Payment</p>
              <div className="space-y-2">
                {[['Cash (₹)', cashAmt, setCashAmt],['Credit (₹)', creditAmt, setCreditAmt],['Online (₹)', onlineAmt, setOnlineAmt]].map(([label, val, setter]: any) => <div key={label as string} className="flex items-center gap-2"><label className="text-xs text-slate-500 w-20 font-medium">{label}</label><input type="number" min={0} className="input flex-1" value={val} onChange={e => setter(Number(e.target.value))}/></div>)}
                <input className="input text-xs" placeholder="Note..." value={note} onChange={e => setNote(e.target.value)}/>
              </div>
            </div>
            <div className="rounded-xl p-4 border border-indigo-800/30" style={{ background: 'linear-gradient(135deg,#1E293B 0%,#0F172A 100%)' }}>
              <div className="flex justify-between text-sm text-slate-300 mb-1"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-lg text-white border-t border-indigo-800 pt-2 mb-4"><span>Grand Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
              {creditAmt > 0 && <div className="bg-amber-500/20 rounded-lg px-3 py-2 text-xs text-amber-300 mb-3">📋 ₹{creditAmt} will increase customer pending balance</div>}
              {(cashAmt > 0 || onlineAmt > 0) && <div className="bg-emerald-500/20 rounded-lg px-3 py-2 text-xs text-emerald-300 mb-3">💰 ₹{cashAmt + onlineAmt} auto Jama entry will be created</div>}
              <button onClick={submit} disabled={submitting || cart.length === 0} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50">
                {submitting ? 'Processing...' : '🧾 Generate Bill'}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewBill && <Modal open={!!viewBill} onClose={() => setViewBill(null)} title={`Bill: ${viewBill.billNumber}`} size="lg">
        <div ref={printRef} className="p-4 font-mono text-sm">
          <div className="text-center border-b border-dashed pb-3 mb-3"><h2 className="font-bold text-base">{SHOP}</h2><p className="text-xs text-gray-500">Bill: {viewBill.billNumber}</p><p className="text-xs text-gray-500">{new Date(viewBill.createdAt).toLocaleString('en-IN')}</p><p className="text-xs font-medium">Customer: {viewBill.customerName}</p></div>
          <table className="w-full text-xs mb-3"><thead><tr className="border-b"><th className="text-left py-1">Item</th><th className="text-center">Qty</th><th className="text-right">Rate</th><th className="text-right">Total</th></tr></thead>
            <tbody>{viewBill.items?.map((i: any, idx: number) => <tr key={idx} className="border-b border-dashed"><td className="py-1">{i.productName}</td><td className="text-center">{i.quantity} {i.unit}</td><td className="text-right">₹{i.sellingPrice}</td><td className="text-right font-bold">₹{i.totalPrice?.toFixed(2)}</td></tr>)}</tbody>
          </table>
          <div className="border-t border-dashed pt-2 text-right"><div className="flex justify-between font-bold text-base"><span>TOTAL</span><span>₹{viewBill.grandTotal?.toFixed(2)}</span></div></div>
          <div className="text-center mt-4 text-xs text-gray-400 border-t border-dashed pt-3"><p>Thank you for shopping! 🙏</p><p>{SHOP}</p></div>
        </div>
        <button onClick={handlePrint} className="btn-primary w-full mt-3">🖨️ Print Bill</button>
      </Modal>}
    </div>
  )
}
