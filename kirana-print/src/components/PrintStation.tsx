import { useState, useEffect, useRef } from 'react'
import { printService } from '../services/print-service'
import { useWeightReader } from '../hooks/useWeightReader'
import QRLabel from './QRLabel'
import { useReactToPrint } from 'react-to-print'
import toast from 'react-hot-toast'

type Step = 'select'|'weigh'|'preview'

export default function PrintStation() {
  const [products, setProducts] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<any>(null)
  const [step, setStep] = useState<Step>('select')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [price, setPrice] = useState(0)
  const [copies, setCopies] = useState(1)
  const [generating, setGenerating] = useState(false)
  const [labelDate, setLabelDate] = useState('')
  const { weight, setWeight, reading, manualMode, readFromScale } = useWeightReader()
  const labelRef = useRef<HTMLDivElement>(null)
  const handlePrint = useReactToPrint({ content: () => labelRef.current })

  useEffect(() => { printService.getProducts().then(r => { const p = r.data.data.sort((a:any,b:any) => a.listNumber-b.listNumber); setProducts(p); setFiltered(p) }) }, [])
  useEffect(() => { const q = search.toLowerCase(); setFiltered(products.filter(p => p.name.toLowerCase().includes(q) || String(p.listNumber).includes(q))) }, [search, products])

  const selectProduct = (p: any) => { setSelected(p); setStep('weigh'); readFromScale() }

  const generateLabel = async () => {
    if (!selected || !weight) { toast.error('Enter weight'); return }
    setGenerating(true)
    try {
      const res = await printService.generateQR({ productName: selected.name, weight, unit: 'g', pricePerKg: selected.sellingPrice })
      setQrDataUrl(res.data.data.qrCode); setPrice(res.data.data.price); setLabelDate(new Date().toLocaleDateString('en-IN')); setStep('preview')
    } catch { toast.error('Failed to generate QR') }
    finally { setGenerating(false) }
  }

  const reset = () => { setSelected(null); setStep('select'); setQrDataUrl(''); setPrice(0); setSearch('') }

  return (
    <div className="space-y-5">
      {/* Step indicator */}
      <div className="flex items-center gap-2 no-print">
        {(['select','weigh','preview'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === s ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{i+1}</div>
            <span className={`text-sm font-medium ${step === s ? 'text-indigo-600' : 'text-gray-400'}`}>{s.charAt(0).toUpperCase()+s.slice(1)}</span>
            {i < 2 && <div className="w-8 h-0.5 bg-gray-300"/>}
          </div>
        ))}
      </div>

      {step === 'select' && (
        <div className="card no-print">
          <h2 className="text-base font-bold text-slate-800 mb-4">📦 Select Product</h2>
          <input className="input mb-4" placeholder="Search by name or list number..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2 max-h-96 overflow-y-auto">
            {filtered.map(p => (
              <button key={p._id} onClick={()=>selectProduct(p)} className="bg-white border border-slate-200 rounded-xl p-2.5 text-center hover:border-indigo-400 hover:shadow-md transition-all">
                <div className="text-xs text-indigo-500 font-bold mb-1">#{p.listNumber}</div>
                <div className="text-xs font-semibold text-slate-800 truncate">{p.name}</div>
                <div className="text-xs font-bold text-emerald-700 mt-1">₹{p.sellingPrice}/{p.unit}</div>
                {p.isWeightBased && <div className="text-xs text-blue-400 mt-0.5">⚖️</div>}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'weigh' && selected && (
        <div className="card no-print">
          <div className="flex items-center justify-between mb-5"><h2 className="text-base font-bold text-slate-800">⚖️ Weigh Product</h2><button onClick={reset} className="btn-secondary text-sm">← Back</button></div>
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-5"><p className="text-indigo-700 font-semibold">{selected.name}</p><p className="text-indigo-500 text-sm">₹{selected.sellingPrice} per {selected.unit}</p></div>
          <div className="text-center mb-5">
            <div className={`inline-flex items-center justify-center w-36 h-36 rounded-full border-4 text-3xl font-bold mb-4 ${weight?'border-emerald-400 bg-emerald-50 text-emerald-700':'border-slate-300 bg-slate-50 text-slate-400'}`}>{reading?'...':weight?`${weight}g`:'0g'}</div>
            <div><button onClick={readFromScale} disabled={reading} className="btn-primary mr-3">{reading?'⏳ Reading...':'⚖️ Read Scale'}</button></div>
          </div>
          <div className="mb-4"><label className="label">Enter Weight Manually (grams)</label><div className="flex gap-2"><input type="number" min={1} className="input flex-1" placeholder="e.g. 500" value={weight||''} onChange={e=>setWeight(Number(e.target.value))}/><span className="flex items-center text-slate-500 text-sm">grams</span></div></div>
          {weight&&weight>0&&<div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-4 text-center"><span className="text-slate-600 text-sm">Price: </span><span className="text-2xl font-bold text-emerald-600">₹{((selected.sellingPrice/1000)*weight).toFixed(2)}</span></div>}
          <div className="flex gap-3 items-end">
            <div className="flex-1"><label className="label">Copies</label><input type="number" min={1} max={20} className="input" value={copies} onChange={e=>setCopies(Number(e.target.value))}/></div>
            <button onClick={generateLabel} disabled={generating||!weight} className="btn-primary h-10 px-6">{generating?'⏳ Generating...':'🏷️ Generate Label'}</button>
          </div>
        </div>
      )}

      {step === 'preview' && selected && qrDataUrl && (
        <>
          <div className="card no-print">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-800">🏷️ Label Preview</h2>
              <div className="flex gap-2"><button onClick={()=>setStep('weigh')} className="btn-secondary">← Back</button><button onClick={reset} className="btn-secondary">New Label</button><button onClick={handlePrint} className="btn-primary">🖨️ Print {copies} Label{copies>1?'s':''}</button></div>
            </div>
            <div className="flex justify-center p-4 bg-slate-100 rounded-xl">
              <div style={{ background:'#fff', width:'280px', height:'200px', border:'2px solid #333', borderRadius:'4px', display:'flex', alignItems:'center', gap:'12px', padding:'12px' }}>
                <img src={qrDataUrl} alt="QR" style={{ width:'90px', height:'90px', flexShrink:0 }}/>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:'8px', color:'#666' }}>New Gurukrupa Kirana Stores</p>
                  <p style={{ fontWeight:'bold', fontSize:'14px', marginTop:'4px' }}>{selected.name}</p>
                  <span style={{ background:'#4F46E5', color:'#fff', padding:'2px 8px', borderRadius:'4px', fontSize:'11px', fontWeight:'bold', display:'inline-block', marginTop:'6px' }}>{weight}g</span>
                  <p style={{ fontSize:'18px', fontWeight:'bold', color:'#059669', marginTop:'4px' }}>₹{price.toFixed(2)}</p>
                  <p style={{ fontSize:'8px', color:'#888', marginTop:'2px' }}>{labelDate}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden"><QRLabel ref={labelRef} productName={selected.name} weight={weight!} unit="g" price={price} qrCodeDataUrl={qrDataUrl} date={labelDate} copies={copies}/></div>
        </>
      )}
    </div>
  )
}
