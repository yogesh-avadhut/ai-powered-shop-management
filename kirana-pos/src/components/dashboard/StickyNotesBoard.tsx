import { useState, useEffect } from 'react'
import { stickyNoteService } from '../../services/sticky-note-service'
import toast from 'react-hot-toast'
const COLORS = ['#FEF3C7','#DCFCE7','#DBEAFE','#FCE7F3','#FEE2E2','#EDE9FE']
export default function StickyNotesBoard() {
  const [notes, setNotes] = useState<any[]>([])
  const [content, setContent] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const load = async () => { try { const r = await stickyNoteService.getAll(); setNotes(r.data.data) } catch {} }
  useEffect(() => { load() }, [])
  const add = async () => { if (!content.trim()) return; try { await stickyNoteService.create({ content, color }); setContent(''); load(); toast.success('Note added') } catch { toast.error('Failed') } }
  const remove = async (id: string) => { try { await stickyNoteService.delete(id); load() } catch {} }
  return (
    <div className="card">
      <p className="section-title">Quick Notes</p>
      <div className="flex gap-2 mb-3">
        <input value={content} onChange={e => setContent(e.target.value)} placeholder="Write a note..." className="input flex-1 text-xs" onKeyDown={e => e.key === 'Enter' && add()}/>
        <div className="flex gap-1 items-center">{COLORS.map(c => <button key={c} onClick={() => setColor(c)} style={{ backgroundColor: c, outline: color === c ? '2px solid #4F46E5' : 'none', outlineOffset: '1px' }} className="w-5 h-5 rounded-full border border-slate-200"/>)}</div>
        <button onClick={add} className="btn-primary px-3 text-xs">Add</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
        {notes.length === 0 ? <div className="col-span-3 text-center py-4 text-slate-300 text-xs">No notes yet</div>
          : notes.map(n => <div key={n._id} style={{ backgroundColor: n.color }} className="p-2.5 rounded-lg relative group border border-black/5"><p className="text-xs text-slate-700 leading-relaxed pr-4">{n.content}</p><p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleDateString('en-IN')}</p><button onClick={() => remove(n._id)} className="absolute top-1.5 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 text-sm font-bold">×</button></div>)}
      </div>
    </div>
  )
}
