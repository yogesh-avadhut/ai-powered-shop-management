import { useState, useEffect } from 'react'
import { supplierService } from '../services/supplier-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

const empty = { name:'',mobile:'',altMobile:'',address:'',email:'',companyName:'',gstNumber:'' }

export default function SuppliersPage() {
  const { t } = useLang()
  const [tab, setTab] = useState('Active')
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState(empty)
  const [deleteId, setDeleteId] = useState<string|null>(null)

  const load = async () => { setLoading(true); try { const r = tab==='Active'?await supplierService.getAll():await supplierService.getDeleted(); setSuppliers(r.data.data) } catch {} finally { setLoading(false) } }
  useEffect(() => { load() }, [tab])

  const submit = async (e: React.FormEvent) => { e.preventDefault(); try { editing?await supplierService.update(editing._id,form):await supplierService.create(form); toast.success(editing?'Updated!':'Created!'); setShowForm(false); setEditing(null); setForm(empty); load() } catch { toast.error('Failed') } }

  const cols = [
    { key:'name', label:'Name', render:(r:any)=><span className="font-semibold text-slate-800">{r.name}</span> },
    { key:'companyName', label:'Company' },
    { key:'mobile', label:'Mobile' },
    { key:'gstNumber', label:'GST No.' },
    { key:'pendingAmount', label:'Pending', render:(r:any)=><span className={r.pendingAmount>0?'text-red-600 font-bold':'text-emerald-600'}>₹{r.pendingAmount?.toFixed(2)}</span> },
    { key:'status', label:t('status'), render:(r:any)=><span className={r.status==='active'?'badge-active':'badge-deleted'}>{r.status}</span> },
    { key:'actions', label:'', render:(r:any)=><div className="flex gap-2">{r.status==='active'?<><button onClick={()=>{setEditing(r);setForm({...r});setShowForm(true)}} className="text-amber-600 hover:underline text-xs">{t('edit')}</button><button onClick={()=>setDeleteId(r._id)} className="text-red-400 hover:underline text-xs">{t('delete')}</button></>:<button onClick={async()=>{await supplierService.restore(r._id);toast.success('Restored');load()}} className="text-emerald-600 hover:underline text-xs">{t('restore')}</button>}</div>}
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('suppliers')} subtitle={`${suppliers.length} records`} breadcrumb="CRM" action={<button onClick={()=>{setEditing(null);setForm(empty);setShowForm(true)}} className="btn-primary">+ {t('addSupplier')}</button>}/>
      <div className="flex gap-2">{['Active','Deleted'].map(x=><button key={x} onClick={()=>setTab(x)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all ${tab===x?'bg-indigo-600 text-white border-indigo-600':'bg-white text-slate-600 border-slate-200'}`}>{x}</button>)}</div>
      <DataTable columns={cols} data={suppliers} loading={loading}/>
      <Modal open={showForm} onClose={()=>setShowForm(false)} title={editing?'Edit Supplier':'Add Supplier'} size="lg">
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          {[['name','Name','text',true],['mobile','Mobile','tel',true],['altMobile','Alt Mobile','tel',false],['companyName','Company','text',false],['gstNumber','GST No.','text',false],['email','Email','email',false],['address','Address','text',false]].map(([k,l,tp,req])=>(
            <div key={k as string}><label className="label">{l as string}</label><input type={tp as string} required={!!req} className="input" value={(form as any)[k as string]} onChange={e=>setForm({...form,[k as string]:e.target.value})}/></div>
          ))}
          <div className="col-span-2 flex gap-3 justify-end pt-2"><button type="button" onClick={()=>setShowForm(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">{editing?t('save'):'Create'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Supplier" message="Move supplier to deleted?" onConfirm={async()=>{await supplierService.softDelete(deleteId!);toast.success('Deleted');setDeleteId(null);load()}} onCancel={()=>setDeleteId(null)} confirmLabel="Delete" danger/>
    </div>
  )
}
