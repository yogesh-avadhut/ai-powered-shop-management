import { forwardRef } from 'react'
const SHOP = 'New Gurukrupa Kirana Stores Barshi'
interface Props { productName: string; weight: number; unit: string; price: number; qrCodeDataUrl: string; date: string; copies?: number }
const QRLabel = forwardRef<HTMLDivElement, Props>(({ productName, weight, unit, price, qrCodeDataUrl, date, copies=1 }, ref) => (
  <div ref={ref}>
    {Array.from({ length: copies }).map((_, i) => (
      <div key={i} style={{ width:'7cm', height:'5cm', border:'1px solid #333', display:'flex', alignItems:'center', gap:'10px', padding:'10px', fontFamily:'monospace', pageBreakAfter:'always', background:'#fff' }}>
        <img src={qrCodeDataUrl} alt="QR" style={{ width:'100px', height:'100px', flexShrink:0 }}/>
        <div style={{ flex:1, overflow:'hidden' }}>
          <div style={{ fontSize:'8px', color:'#666', marginBottom:'2px' }}>{SHOP}</div>
          <div style={{ fontSize:'13px', fontWeight:'bold', lineHeight:1.2, marginBottom:'4px' }}>{productName}</div>
          <div style={{ background:'#4F46E5', color:'#fff', padding:'2px 8px', borderRadius:'4px', fontSize:'11px', fontWeight:'bold', display:'inline-block' }}>{weight}{unit}</div>
          <div style={{ fontSize:'18px', fontWeight:'bold', color:'#059669', marginTop:'4px' }}>₹{price.toFixed(2)}</div>
          <div style={{ fontSize:'8px', color:'#888', marginTop:'2px' }}>{date}</div>
        </div>
      </div>
    ))}
  </div>
))
QRLabel.displayName = 'QRLabel'
export default QRLabel
