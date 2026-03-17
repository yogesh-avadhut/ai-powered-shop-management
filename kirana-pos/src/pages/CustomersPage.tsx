import { useState, useEffect } from 'react'
import { customerService } from '../services/customer-service'
import { billingService } from '../services/billing-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

const empty = { name:'',mobile:'',altMobile:'',address:'',email:'' }

export default function CustomersPage() {
  const { t } = useLang()
  const [tab, setTab] = useState('Active')
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState(empty)
  const [deleteId, setDeleteId] = useState<string|null>(null)
  const [viewCust, setViewCust] = useState<any>(null)
  const [custBills, setCustBills] = useState<any[]>([])
  const [showPayment, setShowPayment] = useState<any>(null)
  const [payAmt, setPayAmt] = useState(0)
  const [payMode, setPayMode] = useState('cash')

  const load = async () => { setLoading(true); try { const r = tab==='Active'?await customerService.getAll():await customerService.getDeleted(); setCustomers(r.data.data) } catch {} finally { setLoading(false) } }
  useEffect(() => { load() }, [tab])

  const openDetail = async (c: any) => { setViewCust(c); try { const r = await billingService.getAll({ customerId: c._id }); setCustBills(r.data.data) } catch {} }

  const submit = async (e: React.FormEvent) => { e.preventDefault(); try { editing?await customerService.update(editing._id,form):await customerService.create(form); toast.success(editing?'Updated!':'Created!'); setShowForm(false); setEditing(null); setForm(empty); load() } catch(err:any){toast.error(err.response?.data?.message||'Failed')} }

  const recordPayment = async () => {
    try { await customerService.recordPayment(showPayment._id, { amount: payAmt, paymentMode: payMode, note: 'Customer payment' }); toast.success(`₹${payAmt} recorded — balance updated!`); setShowPayment(null); setPayAmt(0); load() }
    catch { toast.error('Failed') }
  }

  const cols = [
    { key:'name', label:'Name', render:(r:any)=><span className="font-semibold text-slate-800">{r.name}</span> },
    { key:'mobile', label:'Mobile' },
    { key:'address', label:'Address', render:(r:any)=><span className="text-xs text-slate-500">{r.address||'—'}</span> },
    { key:'pendingBalance', label:t('pending'), render:(r:any)=><span className={r.pendingBalance>0?'text-red-600 font-bold':'text-emerald-600 font-semibold'}>₹{r.pendingBalance?.toFixed(2)}</span> },
    { key:'createdAt', label:'Joined', render:(r:any)=>new Date(r.createdAt).toLocaleDateString('en-IN') },
    { key:'actions', label:'', render:(r:any)=><div className="flex gap-2">
      {r.status==='active'?<>
        <button onClick={()=>openDetail(r)} className="text-indigo-600 hover:underline text-xs">Details</button>
        {r.pendingBalance>0&&<button onClick={()=>setShowPayment(r)} className="text-emerald-600 hover:underline text-xs font-semibold">Collect</button>}
        <button onClick={()=>{setEditing(r);setForm({...r});setShowForm(true)}} className="text-amber-600 hover:underline text-xs">{t('edit')}</button>
        <button onClick={()=>setDeleteId(r._id)} className="text-red-400 hover:underline text-xs">{t('delete')}</button>
      </>:<button onClick={async()=>{await customerService.restore(r._id);toast.success('Restored');load()}} className="text-emerald-600 hover:underline text-xs">{t('restore')}</button>}
    </div>}
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('customers')} subtitle={`${customers.length} records`} breadcrumb="CRM" action={<button onClick={()=>{setEditing(null);setForm(empty);setShowForm(true)}} className="btn-primary">+ {t('addCustomer')}</button>}/>
      <div className="flex gap-2">{['Active','Deleted'].map(x=><button key={x} onClick={()=>setTab(x)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all ${tab===x?'bg-indigo-600 text-white border-indigo-600':'bg-white text-slate-600 border-slate-200'}`}>{x}</button>)}</div>
      <DataTable columns={cols} data={customers} loading={loading}/>

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={editing?'Edit Customer':'Add Customer'}>
        <form onSubmit={submit} className="space-y-3">
          {[['name','Full Name','text',true],['mobile','Mobile','tel',true],['altMobile','Alt Mobile','tel',false],['address','Address','text',false],['email','Email','email',false]].map(([k,l,tp,req])=>(
            <div key={k as string}><label className="label">{l as string}</label><input type={tp as string} required={!!req} className="input" value={(form as any)[k as string]} onChange={e=>setForm({...form,[k as string]:e.target.value})}/></div>
          ))}
          <div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowForm(false)} className="btn-secondary flex-1">Cancel</button><button type="submit" className="btn-primary flex-1">{editing?t('save'):'Create'}</button></div>
        </form>
      </Modal>

      {viewCust&&<Modal open={!!viewCust} onClose={()=>setViewCust(null)} title={`Customer: ${viewCust.name}`} size="xl">
        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          {[['Mobile',viewCust.mobile],['Alt Mobile',viewCust.altMobile||'—'],['Address',viewCust.address||'—'],['Email',viewCust.email||'—']].map(([l,v])=><div key={l as string}><span className="text-slate-500 text-xs">{l as string}:</span> <span className="font-medium">{v as string}</span></div>)}
          <div className="col-span-2"><span className="text-slate-500 text-xs">Pending Balance:</span> <span className={`text-lg font-bold ml-1 ${viewCust.pendingBalance>0?'text-red-600':'text-emerald-600'}`}>₹{viewCust.pendingBalance?.toFixed(2)}</span></div>
        </div>
        {viewCust.pendingBalance>0&&<div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-4 flex items-center justify-between"><p className="text-sm text-emerald-800">Outstanding: ₹{viewCust.pendingBalance?.toFixed(2)}</p><button onClick={()=>setShowPayment(viewCust)} className="btn-success text-sm">Collect Payment</button></div>}
        <p className="section-title">Billing History ({custBills.length})</p>
        <div className="max-h-48 overflow-y-auto border rounded-lg">
          {custBills.length===0?<p className="text-center text-slate-400 py-4 text-sm">No bills</p>:custBills.map(b=><div key={b._id} className="flex justify-between px-3 py-2 border-b text-sm"><span className="font-mono text-xs text-indigo-700">{b.billNumber}</span><span>{new Date(b.createdAt).toLocaleDateString('en-IN')}</span><span className="font-semibold">₹{b.grandTotal}</span><span className={b.paymentStatus==='paid'?'text-emerald-600':'text-red-600'}>{b.paymentStatus}</span></div>)}
        </div>
      </Modal>}

      {showPayment&&<Modal open={!!showPayment} onClose={()=>setShowPayment(null)} title={`Collect Payment: ${showPayment.name}`}>
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 mb-4"><p className="text-sm font-semibold text-emerald-800">Current Pending: ₹{showPayment.pendingBalance?.toFixed(2)}</p><p className="text-xs text-emerald-600 mt-0.5">Recording this will reduce pending balance AND create auto Jama entry.</p></div>
        <div className="space-y-3">
          <div><label className="label">{t('amount')} (₹)</label><input type="number" min={1} max={showPayment.pendingBalance} className="input" value={payAmt||''} onChange={e=>setPayAmt(Number(e.target.value))}/></div>
          <div><label className="label">{t('mode')}</label><select className="input" value={payMode} onChange={e=>setPayMode(e.target.value)}><option value="cash">Cash</option><option value="online">Online</option><option value="cheque">Cheque</option></select></div>
          <div className="flex gap-3"><button onClick={()=>setShowPayment(null)} className="btn-secondary flex-1">Cancel</button><button onClick={recordPayment} className="btn-success flex-1">✓ Record Payment</button></div>
        </div>
      </Modal>}

      <ConfirmDialog open={!!deleteId} title="Delete Customer" message="Move customer to deleted?" onConfirm={async()=>{await customerService.softDelete(deleteId!);toast.success('Deleted');setDeleteId(null);load()}} onCancel={()=>setDeleteId(null)} confirmLabel="Delete" danger/>
    </div>
  )
}
