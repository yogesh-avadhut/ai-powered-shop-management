import PrintStation from './components/PrintStation'
export default function App() {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="no-print bg-indigo-700 text-white px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">🖨️ Print Station</h1>
        <p className="text-indigo-200 text-sm">New Gurukrupa Kirana Stores Barshi — QR Label Printer</p>
      </header>
      <main className="p-6 max-w-4xl mx-auto"><PrintStation /></main>
    </div>
  )
}
