import { useState, useEffect } from 'react'
import { userService } from '../services/user-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

const empty = { name:'',email:'',mobile:'',role:'cashier' }

export default function UsersPage() {
  const { t } = useLang()
  const [tab, setTab] = useState('Active')
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState(empty)
  const [deleteId, setDeleteId] = useState<string|null>(null)

  const load = async () => { setLoading(true); try { const r = tab==='Active'?await userService.getAll():await userService.getDeleted(); setUsers(r.data.data) } catch {} finally { setLoading(false) } }
  useEffect(()=>{load()},[tab])

  const submit = async (e:React.FormEvent)=>{e.preventDefault();try{editing?await userService.update(editing._id,form):await userService.create(form);toast.success(editing?'Updated!':'Created!');setShowForm(false);setEditing(null);setForm(empty);load()}catch{toast.error('Failed')}}

  const roleColors:Record<string,string>={super_admin:'bg-purple-100 text-purple-800',admin:'bg-blue-100 text-blue-800',cashier:'bg-emerald-100 text-emerald-800'}
  const cols=[
    {key:'name',label:'Name',render:(r:any)=><span className="font-semibold text-slate-800">{r.name}</span>},
    {key:'email',label:'Email'},
    {key:'mobile',label:'Mobile'},
    {key:'role',label:'Role',render:(r:any)=><span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${roleColors[r.role]}`}>{r.role?.replace('_',' ')}</span>},
    {key:'createdAt',label:'Created',render:(r:any)=>new Date(r.createdAt).toLocaleDateString('en-IN')},
    {key:'actions',label:'',render:(r:any)=><div className="flex gap-2">{r.status==='active'?<><button onClick={()=>{setEditing(r);setForm({...r});setShowForm(true)}} className="text-amber-600 hover:underline text-xs">{t('edit')}</button><button onClick={()=>setDeleteId(r._id)} className="text-red-400 hover:underline text-xs">{t('delete')}</button></>:<button onClick={async()=>{await userService.restore(r._id);toast.success('Restored');load()}} className="text-emerald-600 hover:underline text-xs">{t('restore')}</button>}</div>}
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('users')} subtitle="Manage system users and roles" breadcrumb="Settings" action={<button onClick={()=>{setEditing(null);setForm(empty);setShowForm(true)}} className="btn-primary">+ Add User</button>}/>
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">⚠️ Auth disabled. Uncomment JWT middleware in backend to activate role-based access.</div>
      <div className="flex gap-2">{['Active','Deleted'].map(x=><button key={x} onClick={()=>setTab(x)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all ${tab===x?'bg-indigo-600 text-white border-indigo-600':'bg-white text-slate-600 border-slate-200'}`}>{x}</button>)}</div>
      <DataTable columns={cols} data={users} loading={loading}/>
      <Modal open={showForm} onClose={()=>setShowForm(false)} title={editing?'Edit User':'Add User'}>
        <form onSubmit={submit} className="space-y-3">
          {[['name','Name','text',true],['email','Email','email',true],['mobile','Mobile','tel',true]].map(([k,l,tp,req])=><div key={k as string}><label className="label">{l as string}</label><input type={tp as string} required={!!req} className="input" value={(form as any)[k as string]} onChange={e=>setForm({...form,[k as string]:e.target.value})}/></div>)}
          <div><label className="label">Role</label><select className="input" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="cashier">Cashier</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowForm(false)} className="btn-secondary flex-1">Cancel</button><button type="submit" className="btn-primary flex-1">{editing?t('save'):'Create'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleteId} title="Delete User" message="Delete this user?" onConfirm={async()=>{await userService.softDelete(deleteId!);toast.success('Deleted');setDeleteId(null);load()}} onCancel={()=>setDeleteId(null)} confirmLabel="Delete" danger/>
    </div>
  )
}
