import { useState, useEffect, useRef } from 'react'
import { purchaseService } from '../services/purchase-service'
import { productService } from '../services/product-service'
import { supplierService } from '../services/supplier-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import toast from 'react-hot-toast'
import { useReactToPrint } from 'react-to-print'
import { useLang } from '../context/LanguageContext'

interface PurchaseItem { productId: string; productName: string; barcode: string; unit: string; quantity: number; purchasePrice: number; totalPrice: number }

export default function PurchasePage() {
  const { t } = useLang()
  const [tab, setTab] = useState<'list'|'create'>('list')
  const [purchases, setPurchases] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [barcodeInput, setBarcodeInput] = useState('')
  const [cartItems, setCartItems] = useState<PurchaseItem[]>([])
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null)
  const [paymentMode, setPaymentMode] = useState('cash')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [viewPurchase, setViewPurchase] = useState<any>(null)
  const printRef = useRef<HTMLDivElement>(null)
  const handlePrint = useReactToPrint({ content: () => printRef.current })

  const load = async () => { setLoading(true); try { const r = await purchaseService.getAll(); setPurchases(r.data.data) } catch { toast.error('Failed') } finally { setLoading(false) } }
  useEffect(() => { load() }, [])
  useEffect(() => { productService.getAll().then(r => setProducts(r.data.data)); supplierService.getAll().then(r => setSuppliers(r.data.data)) }, [])

  const searchProduct = () => {
    const p = products.find(x => x.barcode === barcodeInput || x.name.toLowerCase().includes(barcodeInput.toLowerCase()))
    if (!p) { toast.error('Product not found'); return }
    addProduct(p); setBarcodeInput('')
  }

  const addProduct = (p: any) => {
    const ex = cartItems.find(i => i.productId === p._id)
    if (ex) { setCartItems(cartItems.map(i => i.productId === p._id ? { ...i, quantity: i.quantity + 1, totalPrice: (i.quantity + 1) * i.purchasePrice } : i)) }
    else { setCartItems([...cartItems, { productId: p._id, productName: p.name, barcode: p.barcode || '', unit: p.unit, quantity: 1, purchasePrice: p.purchasePrice, totalPrice: p.purchasePrice }]) }
    toast.success(`${p.name} added`, { duration: 800 })
  }

  const updateItem = (productId: string, field: string, value: number) => {
    setCartItems(cartItems.map(i => {
      if (i.productId !== productId) return i
      const updated = { ...i, [field]: value }
      updated.totalPrice = updated.quantity * updated.purchasePrice
      return updated
    }))
  }

  const grandTotal = cartItems.reduce((s, i) => s + i.totalPrice, 0)

  const submit = async () => {
    if (cartItems.length === 0) { toast.error('Add at least one product'); return }
    setSubmitting(true)
    try {
      await purchaseService.create({ supplierId: selectedSupplier?._id || null, supplierName: selectedSupplier?.name || 'Cash Purchase', items: cartItems, grandTotal, paymentMode, note })
      toast.success('Purchase created — stock updated!')
      setCartItems([]); setSelectedSupplier(null); setPaymentMode('cash'); setNote(''); setTab('list'); load()
    } catch { toast.error('Failed to create purchase') }
    finally { setSubmitting(false) }
  }

  const cols = [
    { key: 'purchaseNumber', label: 'Purchase No.', render: (r: any) => <span className="font-mono text-xs font-semibold text-indigo-700">{r.purchaseNumber}</span> },
    { key: 'createdAt', label: 'Date', render: (r: any) => new Date(r.createdAt).toLocaleDateString('en-IN') },
    { key: 'supplierName', label: 'Supplier' },
    { key: 'items', label: 'Items', render: (r: any) => <span className="badge-info">{r.items?.length || 0} items</span> },
    { key: 'grandTotal', label: 'Total', render: (r: any) => <span className="font-bold text-slate-800">₹{r.grandTotal?.toLocaleString('en-IN')}</span> },
    { key: 'paymentMode', label: 'Mode', render: (r: any) => <span className="badge-info capitalize">{r.paymentMode}</span> },
    { key: 'naveEntryCreated', label: 'Nave', render: (r: any) => r.naveEntryCreated ? <span className="badge-active">Auto ✓</span> : <span className="badge-warning">Credit</span> },
    { key: 'actions', label: '', render: (r: any) => <button onClick={() => setViewPurchase(r)} className="text-indigo-600 hover:underline text-xs font-medium">View</button> }
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('purchases')} subtitle="Stock IN — Purchase bills" breadcrumb="Main Menu"
        action={<div className="flex gap-2"><button onClick={() => setTab('list')} className={tab === 'list' ? 'btn-primary' : 'btn-secondary'}>All Purchases</button><button onClick={() => setTab('create')} className={tab === 'create' ? 'btn-primary' : 'btn-secondary'}>+ New Purchase</button></div>} />

      {tab === 'list' && <DataTable columns={cols} data={purchases} loading={loading} emptyMsg="No purchases yet" />}

      {tab === 'create' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 space-y-4">
            <div className="card">
              <p className="section-title">Scan / Search Product</p>
              <div className="flex gap-2">
                <input className="input flex-1" placeholder="Scan barcode or type product name..." value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && searchProduct()} autoFocus />
                <button onClick={searchProduct} className="btn-primary">Add</button>
              </div>
            </div>
            <div className="card">
              <p className="section-title">Quick Select Products ({products.length})</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                {products.map(p => (
                  <button key={p._id} onClick={() => addProduct(p)} className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-left hover:border-indigo-400 hover:bg-indigo-50 transition-all">
                    <div className="text-xs text-slate-400 font-mono">#{p.listNumber}</div>
                    <div className="text-xs font-semibold text-slate-800 truncate">{p.name}</div>
                    <div className="text-xs text-emerald-700 font-bold mt-0.5">₹{p.purchasePrice}/{p.unit}</div>
                  </button>
                ))}
              </div>
            </div>
            {cartItems.length > 0 && (
              <div className="card">
                <p className="section-title">Purchase Cart — {cartItems.length} items</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-slate-100 text-xs text-slate-500 font-semibold"><th className="text-left py-2">Product</th><th className="text-center">Qty</th><th className="text-center">Purchase ₹</th><th className="text-right">Total</th><th></th></tr></thead>
                    <tbody>
                      {cartItems.map(item => (
                        <tr key={item.productId} className="border-b border-slate-50">
                          <td className="py-2 font-medium text-slate-800">{item.productName} <span className="text-slate-400 text-xs">{item.unit}</span></td>
                          <td className="text-center py-2"><input type="number" min={1} value={item.quantity} onChange={e => updateItem(item.productId, 'quantity', Number(e.target.value))} className="w-14 border border-slate-200 rounded text-center text-sm px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"/></td>
                          <td className="text-center py-2"><input type="number" min={0} value={item.purchasePrice} onChange={e => updateItem(item.productId, 'purchasePrice', Number(e.target.value))} className="w-20 border border-slate-200 rounded text-center text-sm px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"/></td>
                          <td className="text-right py-2 font-semibold text-slate-800">₹{item.totalPrice.toFixed(2)}</td>
                          <td className="text-right py-2"><button onClick={() => setCartItems(cartItems.filter(i => i.productId !== item.productId))} className="text-slate-300 hover:text-red-500 font-bold text-lg">×</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-4">
            <div className="card">
              <p className="section-title">Supplier</p>
              <select className="input" value={selectedSupplier?._id || ''} onChange={e => setSelectedSupplier(suppliers.find(s => s._id === e.target.value) || null)}>
                <option value="">Cash Purchase (No Supplier)</option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name} — {s.companyName}</option>)}
              </select>
            </div>
            <div className="card">
              <p className="section-title">Payment Mode</p>
              <select className="input mb-2" value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
                <option value="cash">Cash (auto Nave entry)</option>
                <option value="online">Online (auto Nave entry)</option>
                <option value="cheque">Cheque (auto Nave entry)</option>
                <option value="credit">Credit (no Nave — add later)</option>
              </select>
              {paymentMode !== 'credit' && <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 text-xs text-amber-700">📤 Auto Nave entry will be created for ₹{grandTotal.toFixed(2)}</div>}
              {paymentMode === 'credit' && <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs text-blue-700">📋 Supplier pending will increase by ₹{grandTotal.toFixed(2)}</div>}
              <input className="input mt-2 text-xs" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} />
            </div>
            <div className="bg-indigo-950 text-white rounded-xl p-4 border border-indigo-800/30">
              <div className="flex justify-between text-sm mb-4">
                <span className="text-slate-300">Grand Total</span>
                <span className="font-bold text-xl">₹{grandTotal.toFixed(2)}</span>
              </div>
              <button onClick={submit} disabled={submitting || cartItems.length === 0} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50">
                {submitting ? 'Processing...' : '📦 Create Purchase Bill'}
              </button>
            </div>
          </div>
        </div>
      )}

      {viewPurchase && (
        <Modal open={!!viewPurchase} onClose={() => setViewPurchase(null)} title={`Purchase: ${viewPurchase.purchaseNumber}`} size="lg">
          <div ref={printRef} className="p-3 font-mono text-sm">
            <div className="text-center border-b border-dashed pb-3 mb-3">
              <h2 className="font-bold">New Gurukrupa Kirana Stores Barshi</h2>
              <p className="text-xs text-gray-500">Purchase No: {viewPurchase.purchaseNumber}</p>
              <p className="text-xs">{new Date(viewPurchase.createdAt).toLocaleString('en-IN')}</p>
              <p className="text-xs">Supplier: {viewPurchase.supplierName}</p>
            </div>
            <table className="w-full text-xs mb-3">
              <thead><tr className="border-b"><th className="text-left py-1">Item</th><th>Qty</th><th>Price</th><th className="text-right">Total</th></tr></thead>
              <tbody>{viewPurchase.items?.map((i: any, idx: number) => <tr key={idx} className="border-b border-dashed"><td className="py-1">{i.productName}</td><td className="text-center">{i.quantity} {i.unit}</td><td className="text-center">₹{i.purchasePrice}</td><td className="text-right font-bold">₹{i.totalPrice}</td></tr>)}</tbody>
            </table>
            <div className="border-t border-dashed pt-2 text-right font-bold">Grand Total: ₹{viewPurchase.grandTotal}</div>
          </div>
          <button onClick={handlePrint} className="btn-primary w-full mt-3">🖨️ Print Purchase Bill</button>
        </Modal>
      )}
    </div>
  )
}
