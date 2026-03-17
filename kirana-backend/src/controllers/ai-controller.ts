import { Request, Response } from "express";
import { sendSuccess, sendError } from "../utils/response";
import { getLast7DaysBillings, getTodayBillings } from "../repository/billing-repository";
import { getLowStockProducts, getAllProducts } from "../repository/product-repository";
import { getBalance } from "../repository/balance-repository";
import { getLedgerByProduct } from "../repository/stock-ledger-repository";

const SHOP = "New Gurukrupa Kirana Stores Barshi";
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

async function callClaude(prompt: string): Promise<string> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY not set in .env");

    const response = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
            model: "claude-sonnet-4-6",
            max_tokens: 1000,
            messages: [{ role: "user", content: prompt }]
        })
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Claude API error: ${response.status} — ${err}`);
    }

    const data = await response.json() as any;
    return data.content?.map((b: any) => b.text || "").join("").trim() || "No response";
}

// 1. Daily Business Summary
export const getDailySummaryController = async (_req: Request, res: Response) => {
    try {
        const [bills, balance] = await Promise.all([getTodayBillings(), getBalance()]);
        const totalSales = bills.reduce((s, b) => s + b.grandTotal, 0);
        const totalCredit = bills.reduce((s, b) => s + (b.creditAmount || 0), 0);

        const prompt = `You are a smart business assistant for "${SHOP}", a kirana store in Barshi, Maharashtra.
Today's data:
- Total Sales: ₹${totalSales.toFixed(0)}
- Number of Bills: ${bills.length}
- Credit Given: ₹${totalCredit.toFixed(0)}
- Current Balance: ₹${balance.currentBalance.toFixed(0)}
- Today Jama: ₹${balance.totalJamaToday.toFixed(0)}
- Today Nave: ₹${balance.totalNaveToday.toFixed(0)}

Write a friendly 2-3 line business summary in simple English (mix a little Hindi/Marathi if natural).
Tell the owner how today went, any concern, and one positive note. Be warm and concise. No bullet points.`;

        const result = await callClaude(prompt);
        return sendSuccess(res, "Daily summary generated", { insight: result });
    } catch (e: any) {
        return sendError(res, "Failed to generate summary", e.message);
    }
};

// 2. Tomorrow Sales Prediction
export const getTomorrowPredictionController = async (_req: Request, res: Response) => {
    try {
        const bills = await getLast7DaysBillings();
        const histogram: Record<string, number> = {};
        bills.forEach(b => {
            const d = new Date(b.createdAt).toLocaleDateString("en-IN");
            histogram[d] = (histogram[d] || 0) + b.grandTotal;
        });
        const days = Object.entries(histogram).map(([d, v]) => `${d}: ₹${v.toFixed(0)}`).join(", ");

        const prompt = `You are a sales forecasting assistant for "${SHOP}", a kirana store in Barshi, Maharashtra.
Last 7 days sales: ${days || "No data yet — shop may be new"}

Based on this trend and typical kirana store patterns (weekly cycles, weekend/weekday differences),
predict tomorrow's likely sales range in rupees.
Give a 2-line prediction with confidence level (Low/Medium/High). Practical for a small shop owner.`;

        const result = await callClaude(prompt);
        return sendSuccess(res, "Prediction generated", { insight: result });
    } catch (e: any) {
        return sendError(res, "Failed to generate prediction", e.message);
    }
};

// 3. Stock Reorder Alert
export const getStockAlertController = async (_req: Request, res: Response) => {
    try {
        const lowStock = await getLowStockProducts();
        if (!lowStock || lowStock.length === 0) {
            return sendSuccess(res, "Stock alert", { insight: "✅ All products are well stocked. No reorder needed right now. Keep it up!" });
        }

        const list = (lowStock as any[]).slice(0, 8).map((p: any) =>
            `${p.name} (Stock: ${p.stock} ${p.unit}, Alert level: ${p.lowStockAlert})`
        ).join("; ");

        const prompt = `You are a stock management assistant for "${SHOP}", a kirana store in Barshi.
These products are running low: ${list}

Write a brief 2-3 line urgent reorder advisory.
Mention which items need immediate attention, suggest ordering priority, and give a practical tip.
Simple language, friendly tone.`;

        const result = await callClaude(prompt);
        return sendSuccess(res, "Stock alert generated", { insight: result });
    } catch (e: any) {
        return sendError(res, "Failed to generate stock alert", e.message);
    }
};

// 4. Fraud Detection
export const getFraudAlertController = async (_req: Request, res: Response) => {
    try {
        const bills = await getTodayBillings();
        if (!bills || bills.length === 0) {
            return sendSuccess(res, "Fraud check", { insight: "✅ No bills today yet. Nothing to analyze." });
        }

        const totalBills = bills.length;
        const avg = bills.reduce((s, b) => s + b.grandTotal, 0) / totalBills;
        const highValue = bills.filter(b => b.grandTotal > avg * 3).length;
        const creditBills = bills.filter(b => b.paymentType === "credit").length;
        const zeroAmount = bills.filter(b => b.grandTotal === 0).length;

        const prompt = `You are a fraud detection assistant for "${SHOP}", a kirana store.
Today's billing stats:
- Total bills: ${totalBills}
- Average bill: ₹${avg.toFixed(0)}
- Unusually high-value bills (3x avg): ${highValue}
- Credit bills: ${creditBills}
- Zero-amount bills: ${zeroAmount}

Analyze for suspicious patterns. Give 2-3 line advisory.
If normal, say so positively. Simple language for shop owner.`;

        const result = await callClaude(prompt);
        return sendSuccess(res, "Fraud alert generated", { insight: result });
    } catch (e: any) {
        return sendError(res, "Failed to generate fraud alert", e.message);
    }
};

// 5. Market Price Board
export const getMarketPricesController = async (_req: Request, res: Response) => {
    try {
        const today = new Date().toLocaleDateString("en-IN");

        const prompt = `You are a market price analyst for Barshi, Maharashtra, India. Today is ${today}.

Provide today's approximate wholesale/retail prices for these grocery items.
Use your knowledge of Maharashtra market prices. Be realistic for a kirana store context.

Return ONLY a valid JSON array, no markdown, no explanation, no extra text:
[{"srno":1,"product":"Sugar","barshi":"₹XX/kg","solapur":"₹XX/kg","maharashtra":"₹XX/kg"}]

Items: Sugar, Toor Dal, Chana Dal, Moong Dal, Masoor Dal, Urad Dal, Rajma, Chole,
Rice (common), Wheat Atta, Maida, Rawa, Poha, Sabudana, Sunflower Oil, Groundnut Oil,
Mustard Oil, Coconut Oil, Jaggery, Salt, Red Chilli Powder, Turmeric, Coriander Powder,
Cumin, Peanuts, Cashew.`;

        const result = await callClaude(prompt);

        try {
            const clean = result.replace(/```json|```/g, "").trim();
            const parsed = JSON.parse(clean);
            return sendSuccess(res, "Market prices fetched", { prices: parsed });
        } catch {
            return sendError(res, "Failed to parse market prices", "Invalid JSON from AI");
        }
    } catch (e: any) {
        return sendError(res, "Failed to get market prices", e.message);
    }
};

// 6. Per-product AI Analysis (Stock Card)
export const getProductAnalysisController = async (req: Request, res: Response) => {
    try {
        const { productId } = req.params;
        const products = await getAllProducts();
        const product = (products as any[]).find((p: any) => p._id.toString() === productId);
        if (!product) return sendError(res, "Product not found", "Invalid ID", 404);

        const ledger = await getLedgerByProduct(productId);
        const recentSales = (ledger as any[]).filter((e: any) => e.type === "sale").slice(0, 10);
        const recentPurchases = (ledger as any[]).filter((e: any) => e.type === "purchase").slice(0, 5);
        const margin = product.sellingPrice - product.purchasePrice;
        const marginPct = product.purchasePrice > 0 ? Math.round((margin / product.purchasePrice) * 100) : 0;

        const prompt = `You are a stock analyst for "${SHOP}", a kirana store in Barshi.

Product: ${product.name}
Category: ${product.category || "General"}
Current Stock: ${product.stock} ${product.unit}
Purchase Price: ₹${product.purchasePrice}/${product.unit}
Selling Price: ₹${product.sellingPrice}/${product.unit}
Profit Margin: ₹${margin} (${marginPct}%)
Low Stock Alert: ${product.lowStockAlert} ${product.unit}
Recent sales: ${recentSales.map((e: any) => `${Math.abs(e.quantity)} ${product.unit}`).join(", ") || "No recent sales"}
Recent purchases: ${recentPurchases.map((e: any) => `${e.quantity} ${product.unit}`).join(", ") || "None"}

Write 3-line analysis:
1. Sales velocity (fast/slow/dead stock)
2. Profitability
3. Reorder recommendation
Be specific with numbers. Simple language for shop owner.`;

        const result = await callClaude(prompt);
        return sendSuccess(res, "Product analysis generated", { insight: result });
    } catch (e: any) {
        return sendError(res, "Failed to analyze product", e.message);
    }
};

// 7. Profit Optimization
export const getProfitOptimizationController = async (_req: Request, res: Response) => {
    try {
        const products = await getAllProducts();
        const low = (products as any[])
            .filter((p: any) => p.purchasePrice > 0 && ((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100 < 10)
            .slice(0, 5)
            .map((p: any) => `${p.name} (${Math.round(((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100)}% margin)`);

        const high = (products as any[])
            .filter((p: any) => p.purchasePrice > 0 && ((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100 > 25)
            .slice(0, 3)
            .map((p: any) => `${p.name} (${Math.round(((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100)}% margin)`);

        const prompt = `You are a pricing advisor for "${SHOP}", a kirana store in Barshi, Maharashtra.

Low margin products (below 10%): ${low.join(", ") || "None"}
High margin products (above 25%): ${high.join(", ") || "None"}
Total products: ${products.length}

Give 3 practical pricing/profit optimization tips for this kirana store.
Consider local competition and customer sensitivity. Keep it actionable and simple.`;

        const result = await callClaude(prompt);
        return sendSuccess(res, "Profit optimization generated", { insight: result });
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};
