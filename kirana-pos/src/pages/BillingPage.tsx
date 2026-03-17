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

const SHOP = 'New Gurukrupa Kirana Stores'
const SHOP_ADDR = 'Barshi, Solapur District, Maharashtra'
const SHOP_PHONE = ''

type PayMode = 'cash' | 'credit' | 'online' | 'partial'

export default function BillingPage() {
  const { t } = useLang()
  const [tab, setTab] = useState<'list' | 'create'>('list')
  const [bills, setBills] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [filterPay, setFilterPay] = useState('')
  const [viewBill, setViewBill] = useState<any>(null)

  // Create bill state
  const [cart, setCart] = useState<any[]>([])
  const [selCustomer, setSelCustomer] = useState<any>(null)
  const [payMode, setPayMode] = useState<PayMode>('cash')
  const [cashAmt, setCashAmt] = useState<number>(0)
  const [creditAmt, setCreditAmt] = useState<number>(0)
  const [onlineAmt, setOnlineAmt] = useState<number>(0)
  const [note, setNote] = useState('')
  const [barcode, setBarcode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [productSearch, setProductSearch] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestionIndex, setSuggestionIndex] = useState(-1)
  const barcodeRef = useRef<HTMLDivElement>(null)

  // Print + Save modal
  const [showConfirm, setShowConfirm] = useState(false)
  const [freshBill, setFreshBill] = useState<any>(null)

  const printRef = useRef<HTMLDivElement>(null)
  const handlePrint = useReactToPrint({ content: () => printRef.current })

  const subtotal = cart.reduce((s, i) => s + i.totalPrice, 0)
  const grandTotal = subtotal

  // Auto-fill payment amounts when mode changes
  useEffect(() => {
    if (payMode === 'cash') { setCashAmt(grandTotal); setCreditAmt(0); setOnlineAmt(0) }
    else if (payMode === 'credit') { setCashAmt(0); setCreditAmt(grandTotal); setOnlineAmt(0) }
    else if (payMode === 'online') { setCashAmt(0); setCreditAmt(0); setOnlineAmt(grandTotal) }
    else { setCashAmt(0); setCreditAmt(0); setOnlineAmt(0) }
  }, [payMode, grandTotal])

  const loadBills = async () => {
    setLoading(true)
    try { const r = await billingService.getAll({ search, paymentType: filterPay }); setBills(r.data.data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { loadBills() }, [search, filterPay])
  useEffect(() => {
    productService.getAll().then(r => setProducts(r.data.data))
    customerService.getAll().then(r => setCustomers(r.data.data))
  }, [])

  const addProduct = (p: any) => {
    const ex = cart.find(i => i.productId === p._id)
    if (ex) setCart(cart.map(i => i.productId === p._id ? { ...i, quantity: i.quantity + 1, totalPrice: (i.quantity + 1) * i.sellingPrice } : i))
    else setCart([...cart, { productId: p._id, productName: p.name, unit: p.unit, quantity: 1, sellingPrice: p.sellingPrice, discountPercent: 0, discountAmount: 0, taxPercent: p.taxPercent || 0, taxAmount: 0, totalPrice: p.sellingPrice }])
    toast.success(`${p.name} added`, { duration: 600, icon: '🛒' })
  }

  const searchBarcode = () => {
    const p = products.find(x => x.barcode === barcode || x.name.toLowerCase().includes(barcode.toLowerCase()))
    if (!p) { toast.error('Product not found'); return }
    addProduct(p); setBarcode('')
  }

  const filteredProducts = products.filter(p =>
    !productSearch || p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.barcode?.includes(productSearch)
  )

  // Autocomplete suggestions for barcode/search box
  const suggestions = barcode.trim().length >= 1
    ? products.filter(p =>
        p.name.toLowerCase().includes(barcode.toLowerCase()) ||
        p.barcode?.toLowerCase().includes(barcode.toLowerCase())
      ).slice(0, 8)
    : []

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (barcodeRef.current && !barcodeRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
        setSuggestionIndex(-1)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const generateAndConfirm = async () => {
    if (cart.length === 0) { toast.error('Add items to cart first'); return }
    if (payMode === 'partial' && (cashAmt + creditAmt + onlineAmt) === 0) { toast.error('Enter payment amounts'); return }
    setSubmitting(true)
    try {
      const paymentType = payMode === 'partial'
        ? (cashAmt > 0 && onlineAmt > 0 ? 'mixed' : cashAmt > 0 ? 'cash' : onlineAmt > 0 ? 'online' : 'credit')
        : payMode
      const paymentStatus = creditAmt > 0 ? (cashAmt > 0 || onlineAmt > 0 ? 'partial' : 'credit') : 'paid'

      const res = await billingService.create({
        customerId: selCustomer?._id,
        customerName: selCustomer?.name || 'Walk-in Customer',
        customerMobile: selCustomer?.mobile || '',
        items: cart,
        subtotal,
        totalDiscount: 0,
        totalTax: 0,
        grandTotal,
        cashAmount: payMode === 'cash' ? grandTotal : cashAmt,
        creditAmount: payMode === 'credit' ? grandTotal : creditAmt,
        onlineAmount: payMode === 'online' ? grandTotal : onlineAmt,
        paymentType,
        paymentStatus,
        note,
      })

      setFreshBill(res.data.data || res.data)
      setShowConfirm(true)
      toast.success('Bill generated! 🎉')
    } catch { toast.error('Failed to create bill') }
    finally { setSubmitting(false) }
  }

  const handleSaveAndPrint = () => {
    handlePrint()
    finalizeBill()
  }

  const handleSaveOnly = () => {
    finalizeBill()
  }

  const finalizeBill = () => {
    setShowConfirm(false)
    setFreshBill(null)
    setCart([]); setSelCustomer(null)
    setPayMode('cash'); setCashAmt(0); setCreditAmt(0); setOnlineAmt(0)
    setNote(''); setTab('list'); loadBills()
  }

  const cols = [
    { key: 'billNumber', label: 'Bill No.', render: (r: any) => <span className="font-mono text-xs font-bold text-indigo-700">{r.billNumber}</span> },
    { key: 'createdAt', label: t('date'), render: (r: any) => new Date(r.createdAt).toLocaleDateString('en-IN') },
    { key: 'customerName', label: t('customer') },
    { key: 'grandTotal', label: 'Total', render: (r: any) => <span className="font-bold text-slate-800">₹{r.grandTotal?.toLocaleString('en-IN')}</span> },
    { key: 'paymentType', label: 'Type', render: (r: any) => <span className="badge-info capitalize">{r.paymentType}</span> },
    { key: 'paymentStatus', label: t('status'), render: (r: any) => <span className={r.paymentStatus === 'paid' ? 'badge-active' : r.paymentStatus === 'partial' ? 'badge-warning' : 'badge-deleted'}>{r.paymentStatus}</span> },
    {
      key: 'actions', label: '', render: (r: any) => (
        <div className="flex gap-2">
          <button onClick={() => setViewBill(r)} className="text-indigo-600 hover:underline text-xs">View</button>
          <button onClick={async () => { await billingService.softDelete(r._id); toast.success('Deleted'); loadBills() }} className="text-red-400 hover:underline text-xs">Delete</button>
        </div>
      )
    }
  ]

  const payOptions: { value: PayMode; label: string; icon: string; color: string }[] = [
    { value: 'cash', label: 'Cash', icon: '💵', color: 'emerald' },
    { value: 'online', label: 'Online', icon: '📲', color: 'blue' },
    { value: 'credit', label: 'Credit', icon: '📋', color: 'amber' },
    { value: 'partial', label: 'Partial', icon: '⚡', color: 'purple' },
  ]

  // Print bill data — use freshBill if available (after generation), else viewBill
  const billForPrint = freshBill || viewBill

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('billing')}
        subtitle="Generate and manage customer bills"
        breadcrumb="Main Menu"
        action={
          <div className="flex gap-2">
            <button onClick={() => setTab('list')} className={tab === 'list' ? 'btn-primary' : 'btn-secondary'}>All Bills</button>
            <button onClick={() => setTab('create')} className={tab === 'create' ? 'btn-primary' : 'btn-secondary'}>+ {t('newBill')}</button>
          </div>
        }
      />

      {/* ── LIST TAB ── */}
      {tab === 'list' && (
        <>
          <div className="flex gap-3 flex-wrap">
            <input className="input max-w-xs" placeholder="Search bill / customer..." value={search} onChange={e => setSearch(e.target.value)} />
            <select className="input max-w-44" value={filterPay} onChange={e => setFilterPay(e.target.value)}>
              <option value="">All Types</option>
              {['cash', 'credit', 'online', 'mixed'].map(x => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <DataTable columns={cols} data={bills} loading={loading} />
        </>
      )}

      {/* ── CREATE TAB ── */}
      {tab === 'create' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* LEFT — Products + Cart */}
          <div className="xl:col-span-2 space-y-4">

            {/* Barcode search with autocomplete */}
            <div className="card">
              <p className="section-title mb-3">🔍 Scan / Search Product</p>
              <div className="flex gap-2" ref={barcodeRef}>
                <div className="relative flex-1">
                  <input
                    className="input w-full"
                    placeholder="Scan barcode or type product name..."
                    value={barcode}
                    onChange={e => { setBarcode(e.target.value); setShowSuggestions(true); setSuggestionIndex(-1) }}
                    onFocus={() => barcode.trim().length >= 1 && setShowSuggestions(true)}
                    onKeyDown={e => {
                      if (!showSuggestions || suggestions.length === 0) {
                        if (e.key === 'Enter') searchBarcode()
                        return
                      }
                      if (e.key === 'ArrowDown') { e.preventDefault(); setSuggestionIndex(i => Math.min(i + 1, suggestions.length - 1)) }
                      else if (e.key === 'ArrowUp') { e.preventDefault(); setSuggestionIndex(i => Math.max(i - 1, 0)) }
                      else if (e.key === 'Enter') {
                        e.preventDefault()
                        if (suggestionIndex >= 0) { addProduct(suggestions[suggestionIndex]); setBarcode(''); setShowSuggestions(false); setSuggestionIndex(-1) }
                        else searchBarcode()
                      }
                      else if (e.key === 'Escape') { setShowSuggestions(false); setSuggestionIndex(-1) }
                    }}
                    autoFocus
                  />

                  {/* Suggestions dropdown */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                      {suggestions.map((p, idx) => (
                        <button
                          key={p._id}
                          onMouseDown={e => { e.preventDefault(); addProduct(p); setBarcode(''); setShowSuggestions(false); setSuggestionIndex(-1) }}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors border-b border-slate-50 last:border-0 ${idx === suggestionIndex ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs flex-shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-slate-800 truncate">{p.name}</div>
                            <div className="text-xs text-slate-400">{p.unit}{p.barcode ? ` · ${p.barcode}` : ''}</div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-sm font-bold text-indigo-700">₹{p.sellingPrice}</div>
                            {p.stock !== undefined && (
                              <div className={`text-xs ${p.stock <= 5 ? 'text-red-400' : 'text-slate-400'}`}>
                                {p.stock <= 0 ? 'Out of stock' : `Stock: ${p.stock}`}
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                      <div className="px-4 py-1.5 bg-slate-50 text-xs text-slate-400 text-center">
                        ↑↓ navigate · Enter to add · Esc to close
                      </div>
                    </div>
                  )}

                  {/* No results hint */}
                  {showSuggestions && barcode.trim().length >= 1 && suggestions.length === 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 px-4 py-3 text-sm text-slate-400 text-center">
                      No products found for "<span className="text-slate-600 font-medium">{barcode}</span>"
                    </div>
                  )}
                </div>
                <button onClick={searchBarcode} className="btn-primary px-5">Add</button>
              </div>
            </div>

            {/* Product grid */}
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <p className="section-title">Products ({products.length})</p>
                <input className="input text-xs max-w-40 py-1" placeholder="Filter..." value={productSearch} onChange={e => setProductSearch(e.target.value)} />
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-52 overflow-y-auto pr-1">
                {filteredProducts.map(p => (
                  <button key={p._id} onClick={() => addProduct(p)}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-left hover:border-indigo-400 hover:bg-indigo-50 transition-all group">
                    <div className="text-xs text-slate-400 font-mono">#{p.listNumber}</div>
                    <div className="text-xs font-semibold text-slate-800 truncate group-hover:text-indigo-700">{p.name}</div>
                    <div className="text-xs text-indigo-700 font-bold mt-0.5">₹{p.sellingPrice}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Cart */}
            {cart.length > 0 && (
              <div className="card">
                <p className="section-title mb-3">🛒 Cart — {cart.length} item{cart.length > 1 ? 's' : ''}</p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-500 font-semibold">
                      <th className="text-left py-2">Product</th>
                      <th className="text-center">Qty</th>
                      <th className="text-right">Rate</th>
                      <th className="text-right">Total</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map(i => (
                      <tr key={i.productId} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="py-2 font-medium text-slate-800">{i.productName} <span className="text-slate-400 text-xs">{i.unit}</span></td>
                        <td className="text-center py-2">
                          <input type="number" min={1} value={i.quantity}
                            onChange={e => {
                              const q = Number(e.target.value)
                              if (q <= 0) setCart(cart.filter(x => x.productId !== i.productId))
                              else setCart(cart.map(x => x.productId === i.productId ? { ...x, quantity: q, totalPrice: q * x.sellingPrice } : x))
                            }}
                            className="w-14 border border-slate-200 rounded text-center text-sm px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="text-right py-2 text-slate-500">₹{i.sellingPrice}</td>
                        <td className="text-right py-2 font-semibold text-slate-800">₹{i.totalPrice.toFixed(2)}</td>
                        <td className="text-right py-2">
                          <button onClick={() => setCart(cart.filter(x => x.productId !== i.productId))} className="text-slate-300 hover:text-red-500 font-bold text-lg leading-none">×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* RIGHT — Customer + Payment + Summary */}
          <div className="space-y-4">

            {/* Customer selector */}
            <div className="card">
              <p className="section-title mb-3">👤 {t('customer')}</p>
              <select
                className="input"
                value={selCustomer?._id || ''}
                onChange={e => setSelCustomer(customers.find(c => c._id === e.target.value) || null)}
              >
                <option value="">— Walk-in Customer —</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name} — {c.mobile}</option>)}
              </select>

              {/* Customer info card — shows when selected */}
              {selCustomer && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                      {selCustomer.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 text-sm">{selCustomer.name}</div>
                      <div className="text-xs text-slate-500">{selCustomer.mobile}</div>
                    </div>
                  </div>
                  {selCustomer.address && <div className="text-xs text-slate-500 pl-1">📍 {selCustomer.address}</div>}
                  <div className="flex gap-2 mt-1">
                    {selCustomer.pendingBalance > 0
                      ? <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full">⚠️ Pending ₹{selCustomer.pendingBalance?.toLocaleString('en-IN')}</span>
                      : <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">✅ No Dues</span>
                    }
                  </div>
                </div>
              )}
            </div>

            {/* Payment mode — radio buttons */}
            <div className="card">
              <p className="section-title mb-3">💳 Payment Mode</p>
              <div className="grid grid-cols-2 gap-2">
                {payOptions.map(opt => (
                  <label key={opt.value} className={`flex items-center gap-2 rounded-xl border-2 cursor-pointer px-3 py-2.5 transition-all ${payMode === opt.value
                    ? opt.color === 'emerald' ? 'border-emerald-500 bg-emerald-50'
                      : opt.color === 'blue' ? 'border-blue-500 bg-blue-50'
                        : opt.color === 'amber' ? 'border-amber-500 bg-amber-50'
                          : 'border-purple-500 bg-purple-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <input type="radio" name="paymode" value={opt.value} checked={payMode === opt.value} onChange={() => setPayMode(opt.value as PayMode)} className="sr-only" />
                    <span className="text-base">{opt.icon}</span>
                    <span className={`text-sm font-semibold ${payMode === opt.value
                      ? opt.color === 'emerald' ? 'text-emerald-700'
                        : opt.color === 'blue' ? 'text-blue-700'
                          : opt.color === 'amber' ? 'text-amber-700'
                            : 'text-purple-700'
                      : 'text-slate-600'}`}>{opt.label}</span>
                    {payMode === opt.value && <span className="ml-auto text-xs">●</span>}
                  </label>
                ))}
              </div>

              {/* Partial payment input boxes — only show for partial */}
              {payMode === 'partial' && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-500 font-medium mb-2">Enter amounts (can be mixed):</p>
                  <div className="flex items-center gap-2">
                    <span className="text-base">💵</span>
                    <label className="text-xs text-slate-500 w-16 font-medium">Cash</label>
                    <input type="number" min={0} className="input flex-1 py-1.5 text-sm" placeholder="₹0" value={cashAmt || ''} onChange={e => setCashAmt(Number(e.target.value))} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-base">📲</span>
                    <label className="text-xs text-slate-500 w-16 font-medium">Online</label>
                    <input type="number" min={0} className="input flex-1 py-1.5 text-sm" placeholder="₹0" value={onlineAmt || ''} onChange={e => setOnlineAmt(Number(e.target.value))} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-base">📋</span>
                    <label className="text-xs text-slate-500 w-16 font-medium">Credit</label>
                    <input type="number" min={0} className="input flex-1 py-1.5 text-sm" placeholder="₹0" value={creditAmt || ''} onChange={e => setCreditAmt(Number(e.target.value))} />
                  </div>
                  {/* Partial balance check */}
                  {(cashAmt + onlineAmt + creditAmt) > 0 && (
                    <div className={`text-xs rounded-lg px-3 py-2 mt-1 font-medium ${Math.abs((cashAmt + onlineAmt + creditAmt) - grandTotal) < 0.01
                      ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {Math.abs((cashAmt + onlineAmt + creditAmt) - grandTotal) < 0.01
                        ? '✅ Amounts match total'
                        : `⚠️ Entered ₹${(cashAmt + onlineAmt + creditAmt).toFixed(2)} of ₹${grandTotal.toFixed(2)}`}
                    </div>
                  )}
                </div>
              )}

              {/* Note */}
              <input className="input text-xs mt-3" placeholder="Note (optional)..." value={note} onChange={e => setNote(e.target.value)} />
            </div>

            {/* Bill summary + Generate */}
            <div className="rounded-xl p-4 border border-indigo-800/30" style={{ background: 'linear-gradient(135deg,#1E293B 0%,#0F172A 100%)' }}>
              <div className="flex justify-between text-sm text-slate-300 mb-1">
                <span>Items</span><span>{cart.length} ({cart.reduce((s, i) => s + i.quantity, 0)} qty)</span>
              </div>
              <div className="flex justify-between text-sm text-slate-300 mb-1">
                <span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-xl text-white border-t border-indigo-800 pt-2 mb-3">
                <span>Grand Total</span><span>₹{grandTotal.toFixed(2)}</span>
              </div>

              {/* Payment summary chips */}
              <div className="space-y-1 mb-3">
                {payMode === 'cash' && <div className="bg-emerald-500/20 rounded-lg px-3 py-1.5 text-xs text-emerald-300">💵 Cash ₹{grandTotal.toFixed(2)} — Auto Jama entry</div>}
                {payMode === 'online' && <div className="bg-blue-500/20 rounded-lg px-3 py-1.5 text-xs text-blue-300">📲 Online ₹{grandTotal.toFixed(2)} — Auto Jama entry</div>}
                {payMode === 'credit' && <div className="bg-amber-500/20 rounded-lg px-3 py-1.5 text-xs text-amber-300">📋 Full credit — adds to {selCustomer?.name || 'customer'}'s pending</div>}
                {payMode === 'partial' && cashAmt > 0 && <div className="bg-emerald-500/20 rounded-lg px-3 py-1.5 text-xs text-emerald-300">💵 Cash ₹{cashAmt}</div>}
                {payMode === 'partial' && onlineAmt > 0 && <div className="bg-blue-500/20 rounded-lg px-3 py-1.5 text-xs text-blue-300">📲 Online ₹{onlineAmt}</div>}
                {payMode === 'partial' && creditAmt > 0 && <div className="bg-amber-500/20 rounded-lg px-3 py-1.5 text-xs text-amber-300">📋 Credit ₹{creditAmt} → pending</div>}
              </div>

              <button
                onClick={generateAndConfirm}
                disabled={submitting || cart.length === 0}
                className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 text-base tracking-wide"
              >
                {submitting ? '⏳ Processing...' : '🧾 Generate Bill'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── PRINT + SAVE CONFIRM MODAL ── */}
      {showConfirm && freshBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 py-5 text-center">
              <div className="text-4xl mb-2">🎉</div>
              <h2 className="text-white font-bold text-lg">Bill Generated!</h2>
              <p className="text-indigo-200 text-sm mt-1">{freshBill.billNumber}</p>
            </div>
            <div className="px-6 py-4 text-center">
              <p className="text-slate-600 text-sm mb-1">Customer: <span className="font-semibold text-slate-800">{freshBill.customerName || 'Walk-in Customer'}</span></p>
              <p className="text-2xl font-bold text-slate-800 mt-2">₹{freshBill.grandTotal?.toFixed(2)}</p>
              <p className="text-xs text-slate-400 mt-1 capitalize">{freshBill.paymentType} — {freshBill.paymentStatus}</p>
            </div>
            <div className="px-6 pb-6 flex flex-col gap-3">
              <button
                onClick={handleSaveAndPrint}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all active:scale-95"
              >
                🖨️ Print &amp; Save
              </button>
              <button
                onClick={handleSaveOnly}
                className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all"
              >
                💾 Save Only (No Print)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW BILL MODAL ── */}
      {viewBill && (
        <Modal open={!!viewBill} onClose={() => setViewBill(null)} title={`Bill: ${viewBill.billNumber}`} size="lg">
          <PrintableReceipt bill={viewBill} ref={printRef} />
          <button onClick={handlePrint} className="btn-primary w-full mt-4 flex items-center justify-center gap-2">
            🖨️ Print Bill
          </button>
        </Modal>
      )}

      {/* Hidden print area for fresh bill */}
      {freshBill && (
        <div className="hidden">
          <PrintableReceipt bill={freshBill} ref={printRef} />
        </div>
      )}
    </div>
  )
}

// ── PRINTABLE RECEIPT COMPONENT ──
import React from 'react'

const PrintableReceipt = React.forwardRef<HTMLDivElement, { bill: any }>(({ bill }, ref) => {
  const now = new Date(bill.createdAt || Date.now())
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

  return (
    <div ref={ref}>
      {/* Screen preview */}
      <div className="font-mono text-sm max-w-sm mx-auto bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        {/* Header */}
        <div className="bg-slate-800 text-white px-5 py-4 text-center">
          <div className="text-xs tracking-[0.3em] text-slate-400 uppercase mb-1">Official Receipt</div>
          <h1 className="font-bold text-base leading-tight">{SHOP}</h1>
          <p className="text-xs text-slate-400 mt-0.5">{SHOP_ADDR}</p>
          {SHOP_PHONE && <p className="text-xs text-slate-400">{SHOP_PHONE}</p>}
        </div>

        {/* Bill meta */}
        <div className="px-5 py-3 bg-slate-50 border-b border-dashed border-slate-200 flex justify-between text-xs text-slate-500">
          <div><span className="font-semibold text-slate-700">Bill No:</span> {bill.billNumber}</div>
          <div className="text-right"><div>{dateStr}</div><div>{timeStr}</div></div>
        </div>

        {/* Customer */}
        <div className="px-5 py-2.5 border-b border-dashed border-slate-200">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500">Customer</span>
            <span className="font-semibold text-slate-800">{bill.customerName || 'Walk-in Customer'}</span>
          </div>
          {bill.customerMobile && (
            <div className="flex justify-between text-xs mt-0.5">
              <span className="text-slate-500">Mobile</span>
              <span className="text-slate-700">{bill.customerMobile}</span>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="px-5 py-3">
          <div className="flex text-xs text-slate-400 font-semibold border-b border-slate-100 pb-1.5 mb-2">
            <span className="flex-1">Item</span>
            <span className="w-10 text-center">Qty</span>
            <span className="w-14 text-right">Rate</span>
            <span className="w-16 text-right">Total</span>
          </div>
          {bill.items?.map((item: any, idx: number) => (
            <div key={idx} className="flex text-xs py-1.5 border-b border-dashed border-slate-100 last:border-0">
              <span className="flex-1 font-medium text-slate-800 pr-2 leading-tight">
                {item.productName}
                {item.unit && <span className="text-slate-400"> ({item.unit})</span>}
              </span>
              <span className="w-10 text-center text-slate-600">{item.quantity}</span>
              <span className="w-14 text-right text-slate-500">₹{item.sellingPrice}</span>
              <span className="w-16 text-right font-bold text-slate-800">₹{item.totalPrice?.toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 space-y-1">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Items ({bill.items?.length})</span>
            <span>₹{bill.subtotal?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-base text-slate-800 border-t border-dashed border-slate-300 pt-2 mt-1">
            <span>TOTAL</span>
            <span>₹{bill.grandTotal?.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment breakdown */}
        <div className="px-5 py-3 border-t border-dashed border-slate-200 space-y-1">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1.5">Payment</div>
          {bill.cashAmount > 0 && (
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">💵 Cash</span>
              <span className="font-medium text-emerald-700">₹{bill.cashAmount?.toFixed(2)}</span>
            </div>
          )}
          {bill.onlineAmount > 0 && (
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">📲 Online</span>
              <span className="font-medium text-blue-700">₹{bill.onlineAmount?.toFixed(2)}</span>
            </div>
          )}
          {bill.creditAmount > 0 && (
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">📋 Credit (Pending)</span>
              <span className="font-medium text-amber-700">₹{bill.creditAmount?.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-xs pt-1 border-t border-slate-100">
            <span className="text-slate-500">Status</span>
            <span className={`font-semibold capitalize ${bill.paymentStatus === 'paid' ? 'text-emerald-600' : bill.paymentStatus === 'partial' ? 'text-amber-600' : 'text-red-600'}`}>
              {bill.paymentStatus}
            </span>
          </div>
        </div>

        {/* Note */}
        {bill.note && (
          <div className="px-5 py-2 border-t border-dashed border-slate-200">
            <p className="text-xs text-slate-500 italic">Note: {bill.note}</p>
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-4 text-center border-t border-dashed border-slate-200">
          <p className="text-xs text-slate-400">✦ ✦ ✦</p>
          <p className="text-sm font-semibold text-slate-700 mt-1">Thank you for shopping! 🙏</p>
          <p className="text-xs text-slate-400 mt-0.5">{SHOP}</p>
          <p className="text-xs text-slate-400 mt-2 tracking-widest">* * * * * * * * * *</p>
        </div>
      </div>

      {/* ── PRINT-ONLY THERMAL STYLES ── */}
      <style>{`
        @media print {
          @page {
            size: 80mm auto;
            margin: 0;
          }
          body * { visibility: hidden !important; }
          .print-receipt, .print-receipt * { visibility: visible !important; }
          .print-receipt {
            position: fixed !important;
            top: 0; left: 0;
            width: 80mm !important;
            font-family: 'Courier New', Courier, monospace !important;
            font-size: 11px !important;
            color: #000 !important;
            background: white !important;
          }
        }
      `}</style>

      {/* Actual thermal print layout (hidden on screen, shown on print) */}
      <div className="print-receipt hidden" style={{ width: '80mm', fontFamily: 'Courier New, monospace', fontSize: 11, color: '#000', padding: '4mm 4mm 8mm' }}>
        {/* Shop header */}
        <div style={{ textAlign: 'center', borderBottom: '1px dashed #000', paddingBottom: 6, marginBottom: 6 }}>
          <div style={{ fontSize: 8, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 2 }}>:: Receipt ::</div>
          <div style={{ fontWeight: 'bold', fontSize: 14, lineHeight: 1.2 }}>{SHOP}</div>
          <div style={{ fontSize: 9 }}>{SHOP_ADDR}</div>
          {SHOP_PHONE && <div style={{ fontSize: 9 }}>{SHOP_PHONE}</div>}
        </div>

        {/* Bill info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 2 }}>
          <span>Bill: {bill.billNumber}</span>
          <span>{dateStr}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 4 }}>
          <span>Time: {timeStr}</span>
          <span style={{ textTransform: 'capitalize' }}>{bill.paymentType}</span>
        </div>

        {/* Customer */}
        <div style={{ borderTop: '1px dashed #000', borderBottom: '1px dashed #000', paddingTop: 4, paddingBottom: 4, marginBottom: 4, fontSize: 10 }}>
          <div><strong>Customer:</strong> {bill.customerName || 'Walk-in Customer'}</div>
          {bill.customerMobile && <div><strong>Mobile:</strong> {bill.customerMobile}</div>}
        </div>

        {/* Items header */}
        <div style={{ display: 'flex', fontWeight: 'bold', fontSize: 10, borderBottom: '1px solid #000', paddingBottom: 2, marginBottom: 2 }}>
          <span style={{ flex: 1 }}>Item</span>
          <span style={{ width: 24, textAlign: 'right' }}>Qty</span>
          <span style={{ width: 40, textAlign: 'right' }}>Rate</span>
          <span style={{ width: 48, textAlign: 'right' }}>Amt</span>
        </div>

        {/* Items */}
        {bill.items?.map((item: any, idx: number) => (
          <div key={idx} style={{ display: 'flex', fontSize: 10, paddingBottom: 2, marginBottom: 2, borderBottom: '1px dotted #ccc' }}>
            <span style={{ flex: 1, paddingRight: 4, lineHeight: 1.3 }}>{item.productName}{item.unit ? ` (${item.unit})` : ''}</span>
            <span style={{ width: 24, textAlign: 'right' }}>{item.quantity}</span>
            <span style={{ width: 40, textAlign: 'right' }}>₹{item.sellingPrice}</span>
            <span style={{ width: 48, textAlign: 'right', fontWeight: 'bold' }}>₹{item.totalPrice?.toFixed(2)}</span>
          </div>
        ))}

        {/* Total */}
        <div style={{ borderTop: '2px solid #000', marginTop: 4, paddingTop: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
            <span>Subtotal ({bill.items?.length} items)</span>
            <span>₹{bill.subtotal?.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: 13, borderTop: '1px dashed #000', marginTop: 3, paddingTop: 3 }}>
            <span>TOTAL</span>
            <span>₹{bill.grandTotal?.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment breakdown */}
        <div style={{ borderTop: '1px dashed #000', marginTop: 4, paddingTop: 4, fontSize: 10 }}>
          {bill.cashAmount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Cash Paid</span><span>₹{bill.cashAmount?.toFixed(2)}</span></div>}
          {bill.onlineAmount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Online Paid</span><span>₹{bill.onlineAmount?.toFixed(2)}</span></div>}
          {bill.creditAmount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Credit (Pending)</span><span>₹{bill.creditAmount?.toFixed(2)}</span></div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
            <span>Status</span><span style={{ textTransform: 'uppercase', fontWeight: 'bold' }}>{bill.paymentStatus}</span>
          </div>
        </div>

        {/* Note */}
        {bill.note && <div style={{ borderTop: '1px dashed #000', marginTop: 4, paddingTop: 4, fontSize: 9, fontStyle: 'italic' }}>Note: {bill.note}</div>}

        {/* Footer */}
        <div style={{ textAlign: 'center', borderTop: '1px dashed #000', marginTop: 6, paddingTop: 6, fontSize: 10 }}>
          <div style={{ fontWeight: 'bold', fontSize: 12 }}>Thank You! 🙏</div>
          <div style={{ fontSize: 9, marginTop: 2 }}>{SHOP}</div>
          <div style={{ fontSize: 9 }}>{SHOP_ADDR}</div>
          <div style={{ marginTop: 4, letterSpacing: 4 }}>* * * * *</div>
        </div>
      </div>
    </div>
  )
})

PrintableReceipt.displayName = 'PrintableReceipt'
