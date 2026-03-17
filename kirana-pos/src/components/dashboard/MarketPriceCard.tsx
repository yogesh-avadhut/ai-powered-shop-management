import { useState } from 'react'
import { aiService } from '../../services/ai-service'

interface PriceRow { srno: number; product: string; barshi: string; solapur: string; maharashtra: string }

export default function MarketPriceCard() {
  const [prices, setPrices] = useState<PriceRow[]>([])
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true); setError(null)
    try {
      const data = await aiService.getMarketPrices()
      if (Array.isArray(data) && data.length > 0) {
        setPrices(data)
        setLastUpdated(new Date().toLocaleTimeString('en-IN'))
      } else {
        setError('Could not parse prices. Please try again.')
      }
    } catch (e: any) {
      setError(
        e.response?.data?.message ||
        'Failed to fetch prices. Check that ANTHROPIC_API_KEY is set in backend .env'
      )
    }
    setLoading(false)
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">✦</div>
          <p className="text-sm font-bold text-slate-800">Market Price Board</p>
          <span className="badge-info text-xs">AI Live</span>
        </div>
        <div className="flex items-center gap-2">
          {lastUpdated && <span className="text-xs text-slate-400">Updated {lastUpdated}</span>}
          <button onClick={load} disabled={loading} className="btn-primary text-xs px-3 py-1.5">
            {loading ? '⏳ Fetching...' : "↻ Fetch Today's Prices"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3 text-sm text-red-700">
          ❌ {error}
        </div>
      )}

      {/* Empty state */}
      {prices.length === 0 && !loading && !error && (
        <div className="text-center py-8 text-slate-300">
          <p className="text-3xl mb-2">📊</p>
          <p className="text-sm text-slate-500">Click "Fetch Today's Prices" to get live grocery prices</p>
          <p className="text-xs mt-1 text-slate-400">AI fetches current prices for Barshi, Solapur & Maharashtra</p>
          <p className="text-xs mt-1 text-slate-400">Includes: Sugar, Dal, Rice, Oil, Spices and 20+ items</p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-8">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">AI is fetching today's market prices...</p>
          <p className="text-slate-400 text-xs mt-1">This may take 10–15 seconds</p>
        </div>
      )}

      {/* Price Table */}
      {prices.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="table-header w-10">Sr</th>
                <th className="table-header">Product</th>
                <th className="table-header text-center text-indigo-700">Barshi</th>
                <th className="table-header text-center text-emerald-700">Solapur</th>
                <th className="table-header text-center text-amber-700">Maharashtra Avg</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                  <td className="table-cell text-slate-400">{row.srno}</td>
                  <td className="table-cell font-semibold text-slate-800">{row.product}</td>
                  <td className="table-cell text-center text-indigo-700 font-semibold">{row.barshi}</td>
                  <td className="table-cell text-center text-emerald-700 font-semibold">{row.solapur}</td>
                  <td className="table-cell text-center text-amber-700 font-semibold">{row.maharashtra}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-400 text-center mt-2 pb-1">
            ⚠️ Prices are AI estimates. Verify with local market before purchasing.
          </p>
        </div>
      )}
    </div>
  )
}
