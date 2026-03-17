import { useState, useEffect } from 'react'
import { paymentService } from '../services/payment-service'
import { customerService } from '../services/customer-service'
import { supplierService } from '../services/supplier-service'
import PageHeader from '../components/common/PageHeader'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import PaymentChart from '../components/dashboard/PaymentChart'
import toast from 'react-hot-toast'
import { useLang } from '../context/LanguageContext'

const emptyJama = { date: new Date().toISOString().split('T')[0], partyType: 'customer', partyId: '', partyName: '', amount: 0, paymentMode: 'cash', note: '' }
const emptyNave = { date: new Date().toISOString().split('T')[0], partyType: 'supplier', partyId: '', partyName: '', amount: 0, paymentMode: 'cash', note: '' }

export default function PaymentsPage() {
  const { t } = useLang()
  const [tab, setTab] = useState<'jama'|'nave'>('jama')
  const [jama, setJama] = useState<any[]>([])
  const [nave, setNave] = useState<any[]>([])
  const [chart, setChart] = useState({})
  const [balance, setBalance] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [showJama, setShowJama] = useState(false)
  const [showNave, setShowNave] = useState(false)
  const [showSetBalance, setShowSetBalance] = useState(false)
  const [jamaForm, setJamaForm] = useState(emptyJama)
  const [naveForm, setNaveForm] = useState(emptyNave)
  const [manualBalance, setManualBalance] = useState('')
  const [deleteId, setDeleteId] = useState<string|null>(null)
  const [customers, setCustomers] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])

  const load = async () => {
    setLoading(true)
    try {
      const [j, n, c, b] = await Promise.all([paymentService.getJama(), paymentService.getNave(), paymentService.getLast7Days(), paymentService.getBalance()])
      setJama(j.data.data?.payments || j.data.data || [])
      setNave(n.data.data?.payments || n.data.data || [])
      setChart(c.data.data?.chart || {})
      setBalance(b.data.data)
    } catch { toast.error('Failed') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])
  useEffect(() => { customerService.getAll().then(r => setCustomers(r.data.data)); supplierService.getAll().then(r => setSuppliers(r.data.data)) }, [])

  const submitJama = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await paymentService.createJama(jamaForm)
      toast.success(`₹${jamaForm.amount} Jama recorded — balance updated ↑`)
      setShowJama(false); setJamaForm(emptyJama); load()
    } catch { toast.error('Failed') }
  }

  const submitNave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await paymentService.createNave(naveForm)
      toast.success(`₹${naveForm.amount} Nave recorded — balance updated ↓`)
      setShowNave(false); setNaveForm(emptyNave); load()
    } catch { toast.error('Failed') }
  }

  const setBalanceManually = async () => {
    try { await paymentService.setBalance(Number(manualBalance)); toast.success('Balance set manually'); setShowSetBalance(false); setManualBalance(''); load() }
    catch { toast.error('Failed') }
  }

  const totalJama = jama.reduce((s, p) => s + p.amount, 0)
  const totalNave = nave.reduce((s, p) => s + p.amount, 0)

  const jamacols = [
    { key: 'date', label: t('date'), render: (r: any) => new Date(r.date).toLocaleDateString('en-IN') },
    { key: 'partyName', label: 'From', render: (r: any) => <span className="font-medium text-slate-800">{r.partyName || '—'}</span> },
    { key: 'partyType', label: 'Type', render: (r: any) => <span className={`badge-info capitalize`}>{r.partyType}</span> },
    { key: 'amount', label: t('amount'), render: (r: any) => <span className="text-emerald-700 font-bold">+₹{r.amount?.toLocaleString('en-IN')}</span> },
    { key: 'paymentMode', label: t('mode'), render: (r: any) => <span className="capitalize text-xs text-slate-500">{r.paymentMode}</span> },
    { key: 'entryType', label: 'Entry', render: (r: any) => r.entryType === 'auto' ? <span className="badge-active">Auto</span> : <span className="badge-info">Manual</span> },
    { key: 'note', label: t('note'), render: (r: any) => <span className="text-xs text-slate-400">{r.note || '—'}</span> },
    { key: 'actions', label: '', render: (r: any) => r.entryType !== 'auto' && <button onClick={() => setDeleteId(r._id)} className="text-red-400 hover:text-red-600 text-xs">Delete</button> }
  ]

  const navecols = [
    { key: 'date', label: t('date'), render: (r: any) => new Date(r.date).toLocaleDateString('en-IN') },
    { key: 'partyName', label: 'To', render: (r: any) => <span className="font-medium text-slate-800">{r.partyName || '—'}</span> },
    { key: 'partyType', label: 'Type', render: (r: any) => <span className="badge-warning capitalize">{r.partyType}</span> },
    { key: 'amount', label: t('amount'), render: (r: any) => <span className="text-red-600 font-bold">−₹{r.amount?.toLocaleString('en-IN')}</span> },
    { key: 'paymentMode', label: t('mode'), render: (r: any) => <span className="capitalize text-xs text-slate-500">{r.paymentMode}</span> },
    { key: 'entryType', label: 'Entry', render: (r: any) => r.entryType === 'auto' ? <span className="badge-active">Auto</span> : <span className="badge-info">Manual</span> },
    { key: 'note', label: t('note'), render: (r: any) => <span className="text-xs text-slate-400">{r.note || '—'}</span> },
    { key: 'actions', label: '', render: (r: any) => r.entryType !== 'auto' && <button onClick={() => setDeleteId(r._id)} className="text-red-400 hover:text-red-600 text-xs">Delete</button> }
  ]

  return (
    <div className="space-y-5">
      <PageHeader title={t('payments')} subtitle={`${t('jama')} & ${t('nave')} — Cash Register`} breadcrumb="Finance" />

      {/* Live Balance */}
      <div className="rounded-xl p-4 border border-indigo-800/30 flex items-center justify-between" style={{ background: 'linear-gradient(135deg,#1E293B 0%,#0F172A 100%)' }}>
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{t('balance')}</p>
          <p className="text-3xl font-bold text-white">₹{(balance?.currentBalance || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          <p className="text-slate-500 text-xs mt-1">{t('opening')}: ₹{(balance?.todayOpening || 0).toLocaleString('en-IN')} (12:00 AM snapshot)</p>
        </div>
        <div className="text-right">
          <p className="text-emerald-400 text-sm font-semibold">↑ Jama Today: ₹{(balance?.totalJamaToday || 0).toLocaleString('en-IN')}</p>
          <p className="text-red-400 text-sm font-semibold mt-1">↓ Nave Today: ₹{(balance?.totalNaveToday || 0).toLocaleString('en-IN')}</p>
          <button onClick={() => setShowSetBalance(true)} className="mt-2 text-xs text-slate-400 hover:text-slate-200 underline">Set manually</button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4"><p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">Total Jama</p><p className="text-2xl font-bold text-emerald-700">₹{totalJama.toLocaleString('en-IN')}</p><p className="text-xs text-emerald-500 mt-1">All incoming money</p></div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4"><p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">Total Nave</p><p className="text-2xl font-bold text-red-700">₹{totalNave.toLocaleString('en-IN')}</p><p className="text-xs text-red-500 mt-1">All outgoing money</p></div>
        <div className={`border rounded-xl p-4 ${totalJama - totalNave >= 0 ? 'bg-indigo-50 border-indigo-200' : 'bg-amber-50 border-amber-200'}`}>
          <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${totalJama - totalNave >= 0 ? 'text-indigo-600' : 'text-amber-600'}`}>Net</p>
          <p className={`text-2xl font-bold ${totalJama - totalNave >= 0 ? 'text-indigo-700' : 'text-amber-700'}`}>₹{Math.abs(totalJama - totalNave).toLocaleString('en-IN')}</p>
          <p className={`text-xs mt-1 ${totalJama - totalNave >= 0 ? 'text-indigo-500' : 'text-amber-500'}`}>{totalJama - totalNave >= 0 ? '↑ Surplus' : '↓ Deficit'}</p>
        </div>
      </div>

      <PaymentChart data={chart} />

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-200">
          <button onClick={() => setTab('jama')} className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all ${tab === 'jama' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
            ↓ {t('jama')} — Money IN <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${tab === 'jama' ? 'bg-emerald-500' : 'bg-slate-100 text-slate-600'}`}>{jama.length}</span>
          </button>
          <button onClick={() => setTab('nave')} className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-all ${tab === 'nave' ? 'bg-red-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
            ↑ {t('nave')} — Money OUT <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${tab === 'nave' ? 'bg-red-500' : 'bg-slate-100 text-slate-600'}`}>{nave.length}</span>
          </button>
        </div>
        <div className="p-4">
          {tab === 'jama' && (
            <div className="space-y-3">
              <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-4 py-3 flex items-center justify-between">
                <div><p className="text-sm font-semibold text-emerald-800">Jama = Any money coming IN to the shop</p><p className="text-xs text-emerald-600 mt-0.5">Customer pays → balance ++ and their pending balance --</p></div>
                <button onClick={() => setShowJama(true)} className="btn-success text-sm flex-shrink-0">+ Record Jama</button>
              </div>
              <DataTable columns={jamacols} data={jama} loading={loading} emptyMsg="No Jama entries yet" />
            </div>
          )}
          {tab === 'nave' && (
            <div className="space-y-3">
              <div className="bg-red-50 border border-red-100 rounded-lg px-4 py-3 flex items-center justify-between">
                <div><p className="text-sm font-semibold text-red-800">Nave = Any money going OUT of the shop</p><p className="text-xs text-red-600 mt-0.5">Petrol, rent, supplier payment → balance --</p></div>
                <button onClick={() => setShowNave(true)} className="btn-danger text-sm flex-shrink-0">+ Record Nave</button>
              </div>
              <DataTable columns={navecols} data={nave} loading={loading} emptyMsg="No Nave entries yet" />
            </div>
          )}
        </div>
      </div>

      {/* Jama Modal */}
      <Modal open={showJama} onClose={() => setShowJama(false)} title="Record Jama — Money IN">
        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 mb-4"><p className="text-xs text-emerald-700 font-medium">📥 Balance will INCREASE. If customer, their pending balance will DECREASE.</p></div>
        <form onSubmit={submitJama} className="space-y-3">
          <div><label className="label">{t('date')}</label><input type="date" className="input" value={jamaForm.date} onChange={e => setJamaForm({ ...jamaForm, date: e.target.value })} /></div>
          <div><label className="label">Source</label>
            <select className="input" value={jamaForm.partyType} onChange={e => setJamaForm({ ...jamaForm, partyType: e.target.value, partyId: '', partyName: '' })}>
              <option value="customer">Customer payment</option>
              <option value="sale">Cash sale (manual)</option>
              <option value="other">Other income</option>
            </select>
          </div>
          {jamaForm.partyType === 'customer' && (
            <div><label className="label">{t('customer')}</label>
              <select className="input" value={jamaForm.partyId} onChange={e => { const c = customers.find(x => x._id === e.target.value); setJamaForm({ ...jamaForm, partyId: e.target.value, partyName: c?.name || '' }) }}>
                <option value="">Select customer...</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name} — Pending: ₹{c.pendingBalance}</option>)}
              </select>
            </div>
          )}
          {jamaForm.partyType !== 'customer' && <div><label className="label">From / Description</label><input className="input" value={jamaForm.partyName} onChange={e => setJamaForm({ ...jamaForm, partyName: e.target.value })} placeholder="e.g. Extra cash, loan received..." /></div>}
          <div><label className="label">{t('amount')} (₹)</label><input type="number" min={1} required className="input" value={jamaForm.amount || ''} onChange={e => setJamaForm({ ...jamaForm, amount: Number(e.target.value) })} /></div>
          <div><label className="label">{t('mode')}</label>
            <select className="input" value={jamaForm.paymentMode} onChange={e => setJamaForm({ ...jamaForm, paymentMode: e.target.value })}>
              <option value="cash">Cash</option><option value="online">Online (GPay/PhonePe)</option><option value="cheque">Cheque</option>
            </select>
          </div>
          <div><label className="label">{t('note')}</label><input className="input" value={jamaForm.note} onChange={e => setJamaForm({ ...jamaForm, note: e.target.value })} placeholder="Optional note..." /></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowJama(false)} className="btn-secondary flex-1">Cancel</button><button type="submit" className="btn-success flex-1">✓ Record Jama</button></div>
        </form>
      </Modal>

      {/* Nave Modal */}
      <Modal open={showNave} onClose={() => setShowNave(false)} title="Record Nave — Money OUT">
        <div className="bg-red-50 border border-red-100 rounded-lg p-3 mb-4"><p className="text-xs text-red-700 font-medium">📤 Balance will DECREASE. If supplier, their pending will DECREASE too.</p></div>
        <form onSubmit={submitNave} className="space-y-3">
          <div><label className="label">{t('date')}</label><input type="date" className="input" value={naveForm.date} onChange={e => setNaveForm({ ...naveForm, date: e.target.value })} /></div>
          <div><label className="label">Category</label>
            <select className="input" value={naveForm.partyType} onChange={e => setNaveForm({ ...naveForm, partyType: e.target.value, partyId: '', partyName: '' })}>
              <option value="supplier">Supplier payment</option>
              <option value="expense">Shop expense (petrol, rent etc.)</option>
              <option value="other">Other</option>
            </select>
          </div>
          {naveForm.partyType === 'supplier' ? (
            <div><label className="label">{t('supplier')}</label>
              <select className="input" value={naveForm.partyId} onChange={e => { const s = suppliers.find(x => x._id === e.target.value); setNaveForm({ ...naveForm, partyId: e.target.value, partyName: s?.name || '' }) }}>
                <option value="">Select supplier...</option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name} ({s.companyName}) — Pending: ₹{s.pendingAmount}</option>)}
              </select>
            </div>
          ) : (
            <div><label className="label">Paid To / Description</label><input required className="input" value={naveForm.partyName} onChange={e => setNaveForm({ ...naveForm, partyName: e.target.value })} placeholder="e.g. Petrol, Electricity Bill, Rent..." /></div>
          )}
          <div><label className="label">{t('amount')} (₹)</label><input type="number" min={1} required className="input" value={naveForm.amount || ''} onChange={e => setNaveForm({ ...naveForm, amount: Number(e.target.value) })} /></div>
          <div><label className="label">{t('mode')}</label>
            <select className="input" value={naveForm.paymentMode} onChange={e => setNaveForm({ ...naveForm, paymentMode: e.target.value })}>
              <option value="cash">Cash</option><option value="online">Online (NEFT/UPI)</option><option value="cheque">Cheque</option>
            </select>
          </div>
          <div><label className="label">{t('note')}</label><input className="input" value={naveForm.note} onChange={e => setNaveForm({ ...naveForm, note: e.target.value })} placeholder="Optional note..." /></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowNave(false)} className="btn-secondary flex-1">Cancel</button><button type="submit" className="btn-danger flex-1">✓ Record Nave</button></div>
        </form>
      </Modal>

      {/* Manual Balance Modal */}
      <Modal open={showSetBalance} onClose={() => setShowSetBalance(false)} title="Set Balance Manually">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4"><p className="text-xs text-amber-700">⚠️ This will override the current balance. Use only if correction is needed.</p></div>
        <div className="space-y-3">
          <div><label className="label">New Balance (₹)</label><input type="number" className="input" value={manualBalance} onChange={e => setManualBalance(e.target.value)} placeholder="Enter correct balance..." /></div>
          <div className="flex gap-3"><button onClick={() => setShowSetBalance(false)} className="btn-secondary flex-1">Cancel</button><button onClick={setBalanceManually} className="btn-primary flex-1">Set Balance</button></div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} title="Delete Entry" message="Delete this payment entry? Balance will NOT be reversed." onConfirm={async () => { await paymentService.softDelete(deleteId!); toast.success('Deleted'); setDeleteId(null); load() }} onCancel={() => setDeleteId(null)} confirmLabel="Delete" danger />
    </div>
  )
}
