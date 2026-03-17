import { useState, useEffect } from 'react'
import { returnService } from '../services/return-service'
import { billingService } from '../services/billing-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

export default function ReturnItemsPage() {
  const { t } = useLang()
  const [returns, setReturns] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [billSearch, setBillSearch] = useState('')
  const [foundBill, setFoundBill] = useState<any>(null)
  const [selItems, setSelItems] = useState<any[]>([])
  const [refundMethod, setRefundMethod] = useState('cash')
  const [reason, setReason] = useState('')

  const load = async () => { setLoading(true); try { const r = await returnService.getAll(); setReturns(r.data.data) } catch {} finally { setLoading(false) } }
  useEffect(() => { load() }, [])

  const searchBill = async () => { try { const r = await billingService.getAll({ search: billSearch }); if (r.data.data.length>0) { setFoundBill(r.data.data[0]); setSelItems(r.data.data[0].items.map((i:any)=>({...i,returnQty:0}))) } else toast.error('Bill not found') } catch { toast.error('Search failed') } }

  const submitReturn = async () => {
    if (!foundBill) return
    const items = selItems.filter(i=>i.returnQty>0).map(i=>({ productId:i.productId, productName:i.productName, quantity:i.returnQty, sellingPrice:i.sellingPrice, totalPrice:i.returnQty*i.sellingPrice }))
    if (items.length===0) { toast.error('Select items to return'); return }
    try {
      await returnService.create({ billId:foundBill._id, billNumber:foundBill.billNumber, customerId:foundBill.customerId, customerName:foundBill.customerName, items, totalReturnAmount:items.reduce((s,i)=>s+i.totalPrice,0), refundMethod, reason })
      toast.success('Return processed — stock restored!'); setShowForm(false); setFoundBill(null); setBillSearch(''); setSelItems([]); load()
    } catch { toast.error('Failed') }
  }

  const cols = [
    { key:'returnNumber', label:'Return No.', render:(r:any)=><span className="font-mono text-xs text-indigo-700">{r.returnNumber}</span> },
    { key:'billNumber', label:'Bill No.', render:(r:any)=><span className="font-mono text-xs">{r.billNumber}</span> },
    { key:'customerName', label:t('customer') },
    { key:'totalReturnAmount', label:'Amount', render:(r:any)=>`₹${r.totalReturnAmount?.toFixed(2)}` },
    { key:'refundMethod', label:'Refund', render:(r:any)=><span className="badge-info text-xs capitalize">{r.refundMethod?.replace('_',' ')}</span> },
    { key:'createdAt', label:t('date'), render:(r:any)=>new Date(r.createdAt).toLocaleDateString('en-IN') },
    { key:'actions', label:'', render:(r:any)=><button onClick={async()=>{await returnService.softDelete(r._id);toast.success('Deleted');load()}} className="text-red-400 hover:underline text-xs">{t('delete')}</button>}
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('returns')} subtitle="Customer returns and refunds" breadcrumb="Finance" action={<button onClick={()=>setShowForm(true)} className="btn-primary">+ New Return</button>}/>
      <DataTable columns={cols} data={returns} loading={loading}/>
      <Modal open={showForm} onClose={()=>{setShowForm(false);setFoundBill(null)}} title="Process Return" size="xl">
        <div className="space-y-4">
          <div className="flex gap-2"><input className="input flex-1" placeholder="Enter bill number or customer name..." value={billSearch} onChange={e=>setBillSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&searchBill()}/><button onClick={searchBill} className="btn-primary">Search</button></div>
          {foundBill&&<>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm"><p className="font-semibold text-blue-800">Bill: {foundBill.billNumber}</p><p className="text-blue-600">Customer: {foundBill.customerName} | Total: ₹{foundBill.grandTotal}</p></div>
            <div>{selItems.map((item,i)=><div key={i} className="flex items-center gap-3 py-2 border-b"><div className="flex-1 text-sm font-medium">{item.productName}</div><div className="text-xs text-slate-400">Qty: {item.quantity}</div><div className="text-xs text-slate-400">₹{item.sellingPrice}</div><input type="number" min={0} max={item.quantity} placeholder="Return qty" className="input w-24 text-xs" value={item.returnQty} onChange={e=>setSelItems(selItems.map((si,j)=>j===i?{...si,returnQty:Number(e.target.value)}:si))}/></div>)}</div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Refund Method</label><select className="input" value={refundMethod} onChange={e=>setRefundMethod(e.target.value)}><option value="cash">Cash Refund</option><option value="account_adjustment">Account Adjustment</option><option value="product_exchange">Product Exchange</option></select></div>
              <div><label className="label">Reason</label><input className="input" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Reason..."/></div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-right font-semibold">Return Amount: ₹{selItems.filter(i=>i.returnQty>0).reduce((s,i)=>s+i.returnQty*i.sellingPrice,0).toFixed(2)}</div>
            <button onClick={submitReturn} className="btn-primary w-full">Process Return — Stock will be restored</button>
          </>}
        </div>
      </Modal>
    </div>
  )
}
