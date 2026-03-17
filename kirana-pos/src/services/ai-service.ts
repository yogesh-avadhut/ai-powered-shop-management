const SHOP = 'New Gurukrupa Kirana Stores Barshi'

async function callClaude(prompt: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 1000, messages: [{ role: 'user', content: prompt }] }) })
  const data = await res.json()
  return data.content?.map((b: any) => b.text || '').join('').trim() || 'Unable to generate response.'
}

export const aiService = {
  getDailySummary: (kpi: any) => callClaude(`You are a business assistant for "${SHOP}" kirana store. Today: Sales ₹${kpi.todaySales||0}, Bills ${kpi.todayBillCount||0}, Credit ₹${kpi.todayCreditGiven||0}, Balance ₹${kpi.currentBalance||0}. Write a friendly 2-3 line summary in simple English. No bullet points.`),
  getTomorrowPrediction: (histogram: any) => callClaude(`Sales forecaster for "${SHOP}". Last 7 days: ${Object.entries(histogram).map(([d,v])=>`${d}:₹${v}`).join(', ')||'No data'}. Predict tomorrow's sales range. 2 lines max.`),
  getStockAlert: (lowStock: any[]) => lowStock.length === 0 ? Promise.resolve('✅ All products well stocked. No reorder needed.') : callClaude(`Stock manager for "${SHOP}". Low stock: ${lowStock.slice(0,5).map((p:any)=>`${p.name}(${p.stock}${p.unit})`).join(', ')}. Write 2-line reorder advisory.`),
  getFraudAlert: (bills: any[]) => { if (!bills.length) return Promise.resolve('✅ No suspicious patterns today.'); const avg = bills.reduce((s:number,b:any)=>s+b.grandTotal,0)/(bills.length||1); const high = bills.filter((b:any)=>b.grandTotal>avg*3).length; return callClaude(`Fraud analyst for "${SHOP}". ${bills.length} bills today, avg ₹${avg.toFixed(0)}, ${high} unusually high. Any concerns? 2 lines.`); },
  getMarketPrices: () => callClaude(`You are a market price analyst for Barshi, Maharashtra, India. Today is ${new Date().toLocaleDateString('en-IN')}. Research and provide today's approximate wholesale/retail prices for these grocery items in Barshi, Solapur district, and Maharashtra average. Format as JSON array: [{"srno":1,"product":"Sugar","barshi":"₹XX/kg","solapur":"₹XX/kg","maharashtra":"₹XX/kg"}] for these items: Sugar, Toor Dal, Chana Dal, Moong Dal, Masoor Dal, Urad Dal, Rajma, Chole, Rice (common), Wheat/Atta, Maida, Rawa, Poha, Sabudana, Sunflower Oil, Groundnut Oil, Mustard Oil, Coconut Oil, Jaggery/Gud, Salt, Red Chilli, Turmeric, Coriander Powder, Cumin, Peanuts, Cashew. Return ONLY the JSON array, no other text.`),
  getStockProductAnalysis: (product: any, ledger: any[]) => callClaude(`Stock analyst for "${SHOP}". Product: ${product.name}, Current stock: ${product.stock} ${product.unit}, Purchase price: ₹${product.purchasePrice}, Sell price: ₹${product.sellingPrice}. Ledger: ${ledger.slice(0,10).map((e:any)=>`${e.type}:${e.quantity}`).join(',')}. Give 3-line analysis: sales velocity, profitability, reorder suggestion.`)
}
