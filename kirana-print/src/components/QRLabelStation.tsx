import { useState, useEffect, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useReactToPrint } from 'react-to-print'
import { useWeightReader } from '../hooks/useWeightReader'
import { generateQRLabel, getProducts } from '../services/print-api'
import toast from 'react-hot-toast'

const SHOP_NAME = 'New Gurukrupa Kirana Stores Barshi'
const LABEL_COLORS = ['#FEF3C7', '#DCFCE7', '#DBEAFE', '#FCE7F3', '#FFF7ED']

interface LabelData {
  productName: string
  weight: number
  unit: string
  price: number
  date: string
  shopName: string
  qrValue: string
  labelColor: string
}

export default function QRLabelStation() {
  const [products, setProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [labelData, setLabelData] = useState<LabelData | null>(null)
  const [copies, setCopies] = useState(1)
  const [labelColor, setLabelColor] = useState(LABEL_COLORS[0])
  const [generating, setGenerating] = useState(false)
  const [printQueue, setPrintQueue] = useState<LabelData[]>([])

  const { weight, setWeight, reading, manualMode, readWeight } = useWeightReader()
  const printRef = useRef<HTMLDivElement>(null)
  const handlePrint = useReactToPrint({ content: () => printRef.current })

  useEffect(() => {
    getProducts().then(setProducts).catch(() => toast.error('Failed to load products'))
  }, [])

  const handleGenerate = async () => {
    if (!selectedProduct) { toast.error('Select a product'); return }
    const w = weight || 0
    if (w <= 0) { toast.error('Enter or read weight'); return }

    setGenerating(true)
    try {
      const result = await generateQRLabel({
        productName: selectedProduct.name,
        weight: w,
        unit: 'g',
        pricePerKg: selectedProduct.sellingPrice
      })

      const label: LabelData = {
        productName: selectedProduct.name,
        weight: w,
        unit: 'g',
        price: result.price,
        date: new Date().toLocaleDateString('en-IN'),
        shopName: SHOP_NAME,
        qrValue: JSON.stringify(result.labelData),
        labelColor
      }

      setLabelData(label)

      // Add to queue
      const newQueue: LabelData[] = []
      for (let i = 0; i < copies; i++) newQueue.push(label)
      setPrintQueue(newQueue)

      toast.success(`Label ready for ${selectedProduct.name} — ₹${result.price}`)
    } catch { toast.error('Failed to generate label') }
    finally { setGenerating(false) }
  }

  const clearAll = () => {
    setLabelData(null)
    setPrintQueue([])
    setWeight(null)
    setSelectedProduct(null)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
      {/* Left — Controls */}
      <div className="space-y-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
          <h2 className="font-bold text-gray-800 text-lg mb-4">⚖️ Weight Label Generator</h2>

          {/* Product Select */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
            <select className="input" value={selectedProduct?._id || ''}
              onChange={e => setSelectedProduct(products.find(p => p._id === e.target.value) || null)}>
              <option value="">-- Select Product --</option>
              {products.filter(p => p.isWeightBased).map(p => (
                <option key={p._id} value={p._id}>{p.name} — ₹{p.sellingPrice}/kg</option>
              ))}
              <optgroup label="All Products">
                {products.filter(p => !p.isWeightBased).map(p => (
                  <option key={p._id} value={p._id}>{p.name} — ₹{p.sellingPrice}/kg</option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Weight Input */}
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (grams)</label>
            <div className="flex gap-2">
              <input type="number" min={1} className="input flex-1"
                placeholder={manualMode ? 'Enter weight manually...' : 'Click Read Scale'}
                value={weight || ''}
                onChange={e => setWeight(Number(e.target.value))}
                readOnly={reading} />
              <button onClick={readWeight} disabled={reading}
                className={`btn-primary whitespace-nowrap ${reading ? 'opacity-60 cursor-wait' : ''}`}>
                {reading ? '⏳ Reading...' : '📡 Read Scale'}
              </button>
            </div>
            {manualMode && (
              <p className="text-xs text-amber-600 mt-1">⌨️ Scale not connected — enter weight manually</p>
            )}
            {weight && !reading && (
              <p className="text-xs text-green-600 mt-1">✅ Weight: {weight}g ({(weight / 1000).toFixed(3)} kg)</p>
            )}
          </div>

          {/* Price Preview */}
          {selectedProduct && weight && weight > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Rate: ₹{selectedProduct.sellingPrice}/kg</span>
                <span className="font-bold text-orange-700">
                  Price: ₹{((selectedProduct.sellingPrice / 1000) * weight).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Copies & Color */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Copies</label>
              <input type="number" min={1} max={20} className="input" value={copies}
                onChange={e => setCopies(Math.max(1, Number(e.target.value)))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Label Color</label>
              <div className="flex gap-1 mt-1">
                {LABEL_COLORS.map(c => (
                  <button key={c} onClick={() => setLabelColor(c)}
                    style={{ backgroundColor: c, outline: labelColor === c ? '2px solid #ea580c' : 'none' }}
                    className="w-7 h-7 rounded-full border border-gray-300 transition-all" />
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={handleGenerate} disabled={generating || !selectedProduct}
              className={`btn-primary flex-1 ${generating ? 'opacity-60' : ''}`}>
              {generating ? '⏳ Generating...' : '🏷️ Generate Label'}
            </button>
            {labelData && (
              <>
                <button onClick={handlePrint} className="btn-primary bg-green-600 hover:bg-green-700">🖨️ Print</button>
                <button onClick={clearAll} className="btn-secondary">Clear</button>
              </>
            )}
          </div>
        </div>

        {/* Recent Queue */}
        {printQueue.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-700 mb-2">📋 Print Queue ({printQueue.length} labels)</h3>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {printQueue.map((item, i) => (
                <div key={i} className="flex justify-between text-sm bg-gray-50 rounded px-3 py-1.5">
                  <span>{item.productName}</span>
                  <span className="text-gray-500">{item.weight}g</span>
                  <span className="font-semibold text-orange-600">₹{item.price}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right — Label Preview */}
      <div>
        <h2 className="font-bold text-gray-800 text-lg mb-4">🏷️ Label Preview</h2>

        {!labelData ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 h-80 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-5xl mb-3">🏷️</div>
              <p>Generate a label to see preview</p>
            </div>
          </div>
        ) : (
          <div>
            {/* Printable Area */}
            <div ref={printRef} id="print-area">
              {printQueue.map((item, i) => (
                <LabelCard key={i} data={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function LabelCard({ data }: { data: LabelData }) {
  return (
    <div style={{ backgroundColor: data.labelColor }}
      className="border-2 border-gray-300 rounded-xl p-4 mb-3 max-w-xs mx-auto shadow-md print:shadow-none print:mb-0 print:break-after-page">
      {/* Shop Name */}
      <div className="text-center border-b border-gray-400 pb-2 mb-3">
        <p className="font-bold text-sm text-gray-800 leading-tight">{data.shopName}</p>
      </div>
      {/* QR Code */}
      <div className="flex justify-center mb-3">
        <QRCodeSVG value={data.qrValue} size={100} level="M" />
      </div>
      {/* Product Info */}
      <div className="text-center space-y-1">
        <p className="font-bold text-base text-gray-900">{data.productName}</p>
        <div className="flex justify-between items-center px-2">
          <div className="text-left">
            <p className="text-xs text-gray-500">Weight</p>
            <p className="font-bold text-gray-800">{data.weight}{data.unit}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Price</p>
            <p className="font-bold text-orange-700 text-xl">₹{data.price}</p>
          </div>
        </div>
        <p className="text-xs text-gray-400 border-t border-gray-300 pt-2 mt-2">{data.date}</p>
      </div>
    </div>
  )
}
