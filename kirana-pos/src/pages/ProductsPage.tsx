import { useState, useEffect } from 'react'
import { productService } from '../services/product-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

const emptyForm = { name:'',listNumber:1,category:'',barcode:'',unit:'kg',isWeightBased:false,purchasePrice:0,sellingPrice:0,mrp:0,taxPercent:0,stock:0,lowStockAlert:5 }

export default function ProductsPage() {
  const { t } = useLang()
  const [tab, setTab] = useState('Active')
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(emptyForm)
  const [deleteId, setDeleteId] = useState<string|null>(null)
  const [search, setSearch] = useState('')

  const load = async () => { setLoading(true); try { const r = tab==='Active' ? await productService.getAll() : tab==='Deleted' ? await productService.getDeleted() : await productService.getLowStock(); setProducts(r.data.data) } catch {} finally { setLoading(false) } }
  useEffect(() => { load() }, [tab])

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.barcode?.includes(search))

  const submit = async (e: React.FormEvent) => { e.preventDefault(); try { editing ? await productService.update(editing._id, form) : await productService.create(form); toast.success(editing ? 'Updated!' : 'Created!'); setShowForm(false); setEditing(null); setForm(emptyForm); load() } catch (err: any) { toast.error(err.response?.data?.message || 'Failed') } }

  const cols = [
    { key:'listNumber', label:'#', render:(r:any)=><span className="font-mono text-xs text-slate-400">#{r.listNumber}</span> },
    { key:'name', label:'Product', render:(r:any)=><span className="font-semibold text-slate-800">{r.name}</span> },
    { key:'category', label:'Category', render:(r:any)=>r.category?<span className="badge-info">{r.category}</span>:'—' },
    { key:'sellingPrice', label:'Sell ₹', render:(r:any)=><span className="font-semibold text-indigo-700">₹{r.sellingPrice}</span> },
    { key:'purchasePrice', label:'Buy ₹', render:(r:any)=><span className="text-slate-500">₹{r.purchasePrice}</span> },
    { key:'stock', label:'Stock', render:(r:any)=><span className={`font-bold ${r.stock<=r.lowStockAlert?'text-red-600':'text-emerald-600'}`}>{r.stock} <span className="text-xs font-normal text-slate-400">{r.unit}</span></span> },
    { key:'taxPercent', label:'GST', render:(r:any)=>r.taxPercent>0?<span className="badge-warning">{r.taxPercent}%</span>:'—' },
    { key:'status', label:t('status'), render:(r:any)=><span className={r.status==='active'?'badge-active':'badge-deleted'}>{r.status}</span> },
    { key:'actions', label:'', render:(r:any)=><div className="flex gap-2">{r.status==='active'?<><button onClick={()=>{setEditing(r);setForm({...r});setShowForm(true)}} className="text-indigo-600 hover:underline text-xs">{t('edit')}</button><button onClick={()=>setDeleteId(r._id)} className="text-red-400 hover:underline text-xs">{t('delete')}</button></>:<button onClick={async()=>{await productService.restore(r._id);toast.success('Restored');load()}} className="text-emerald-600 hover:underline text-xs">{t('restore')}</button>}</div> }
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('products')} subtitle={`${filtered.length} products`} breadcrumb="Main Menu" action={<button onClick={()=>{setEditing(null);setForm(emptyForm);setShowForm(true)}} className="btn-primary">+ {t('addProduct')}</button>} />
      <div className="flex items-center gap-3 flex-wrap">
        {['Active','Low Stock','Deleted'].map(x=><button key={x} onClick={()=>setTab(x)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all ${tab===x?'bg-indigo-600 text-white border-indigo-600':'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>{x}</button>)}
        <input className="input max-w-xs ml-auto" placeholder="Search product / barcode..." value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>
      <DataTable columns={cols} data={filtered} loading={loading}/>
      <Modal open={showForm} onClose={()=>setShowForm(false)} title={editing?`Edit: ${editing.name}`:'Add Product'} size="lg">
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          {[['name','Name','text',true],['listNumber','List #','number',true],['category','Category','text',false],['barcode','Barcode','text',false],['unit','Unit','text',true],['purchasePrice','Buy Price ₹','number',true],['sellingPrice','Sell Price ₹','number',true],['mrp','MRP ₹','number',false],['taxPercent','GST %','number',false],['stock','Stock','number',false],['lowStockAlert','Low Alert','number',false]].map(([k,l,tp,req])=>(
            <div key={k as string}><label className="label">{l as string}</label><input type={tp as string} required={!!req} className="input" value={form[k as string]} onChange={e=>setForm({...form,[k as string]:tp==='number'?Number(e.target.value):e.target.value})}/></div>
          ))}
          <div className="col-span-2 flex items-center gap-2 p-3 bg-slate-50 rounded-lg"><input type="checkbox" id="wb" checked={form.isWeightBased} onChange={e=>setForm({...form,isWeightBased:e.target.checked})}/><label htmlFor="wb" className="text-sm text-slate-700 font-medium">⚖️ Weight-based product</label></div>
          <div className="col-span-2 flex gap-3 justify-end pt-2 border-t border-slate-100"><button type="button" onClick={()=>setShowForm(false)} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">{editing?t('save'):'Create'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete Product" message="Move this product to deleted?" onConfirm={async()=>{await productService.softDelete(deleteId!);toast.success('Deleted');setDeleteId(null);load()}} onCancel={()=>setDeleteId(null)} confirmLabel="Delete" danger/>
    </div>
  )
}
