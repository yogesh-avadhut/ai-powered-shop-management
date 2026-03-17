import { useState, useCallback } from 'react'
import { printService } from '../services/print-service'
import toast from 'react-hot-toast'
export function useWeightReader() {
  const [weight, setWeight] = useState<number|null>(null)
  const [reading, setReading] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const readFromScale = useCallback(async () => {
    setReading(true); setManualMode(false)
    try {
      const res = await printService.readWeight()
      const w = res.data.data.weight
      if (w !== null) { setWeight(w); toast.success(`Weight: ${w}g`) }
      else { setManualMode(true); toast('Scale not responding — enter manually', { icon: '⚠️' }) }
    } catch { setManualMode(true); toast('Scale unavailable', { icon: '⚠️' }) }
    finally { setReading(false) }
  }, [])
  return { weight, setWeight, reading, manualMode, readFromScale }
}
