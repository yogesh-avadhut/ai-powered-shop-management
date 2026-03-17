import { useState } from 'react'
interface Props { title: string; icon: string; color: 'indigo'|'emerald'|'amber'|'red'; onGenerate: () => Promise<string>; hint?: string }
const colors = { indigo:'border-indigo-800/30', emerald:'border-emerald-800/30', amber:'border-amber-800/30', red:'border-red-800/30' }
const dots = { indigo:'bg-indigo-400', emerald:'bg-emerald-400', amber:'bg-amber-400', red:'bg-red-400' }
const badges = { indigo:'bg-indigo-600', emerald:'bg-emerald-600', amber:'bg-amber-600', red:'bg-red-600' }
export default function AIInsightCard({ title, icon, color, onGenerate, hint }: Props) {
  const [result, setResult] = useState<string|null>(null)
  const [loading, setLoading] = useState(false)
  const generate = async () => { setLoading(true); try { setResult(await onGenerate()) } catch { setResult('Unable to generate. Try again.') } setLoading(false) }
  return (
    <div className={`rounded-xl p-4 border ${colors[color]}`} style={{ background: 'linear-gradient(135deg,#1E293B 0%,#0F172A 100%)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2"><span className="text-lg">{icon}</span><span className="text-white text-xs font-semibold">{title}</span></div>
        <span className={`text-white text-xs px-2 py-0.5 rounded-full font-bold ${badges[color]}`}>AI</span>
      </div>
      {!result && !loading && <div>{hint && <p className="text-slate-400 text-xs mb-3">{hint}</p>}<button onClick={generate} className="w-full py-2 rounded-lg text-xs font-semibold text-slate-300 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 transition-all">✦ Generate</button></div>}
      {loading && <div className="flex items-center gap-2 py-2"><div className={`w-2 h-2 rounded-full ${dots[color]} animate-bounce`} style={{animationDelay:'0ms'}}/><div className={`w-2 h-2 rounded-full ${dots[color]} animate-bounce`} style={{animationDelay:'150ms'}}/><div className={`w-2 h-2 rounded-full ${dots[color]} animate-bounce`} style={{animationDelay:'300ms'}}/><span className="text-slate-400 text-xs ml-1">Thinking...</span></div>}
      {result && !loading && <div><p className="text-slate-200 text-xs leading-relaxed">{result}</p><button onClick={() => setResult(null)} className="mt-2 text-slate-500 text-xs hover:text-slate-300">↺ Regenerate</button></div>}
    </div>
  )
}
