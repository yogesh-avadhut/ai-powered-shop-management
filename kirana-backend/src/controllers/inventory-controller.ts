import { Request, Response } from "express";
import { getAllProducts, getLowStockProducts, updateStock, getProductById } from "../repository/product-repository";
import { addLedgerEntry, getLedgerByProduct, getStockSummaryByProduct, getLast7DaysSales } from "../repository/stock-ledger-repository";
import { getLast7DaysBillings } from "../repository/billing-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";

export const getInventoryOverviewController = async (_req: Request, res: Response) => {
    try {
        const products = await getAllProducts();
        const lowStock = products.filter((p: any) => p.stock <= p.lowStockAlert);
        const totalStockValue = products.reduce((s: number, p: any) => s + p.stock * p.purchasePrice, 0);
        const totalSellingValue = products.reduce((s: number, p: any) => s + p.stock * p.sellingPrice, 0);
        return sendSuccess(res, "Inventory overview", {
            totalProducts: products.length, lowStockCount: lowStock.length,
            totalStockValue, totalSellingValue,
            potentialProfit: totalSellingValue - totalStockValue,
            lowStockProducts: lowStock, products
        });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getLowStockController = async (_req: Request, res: Response) => {
    try { return sendSuccess(res, "Low stock products", await getLowStockProducts()); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};

// Stock Card — full ledger for one product
export const getStockCardController = async (req: Request, res: Response) => {
    try {
        const { productId } = req.params;
        const product = await getProductById(productId);
        if (!product) return sendNotFound(res, "Product not found");
        const ledger = await getLedgerByProduct(productId);
        const summary = await getStockSummaryByProduct(productId);
        const last7Sales = await getLast7DaysSales(productId);
        const avgDailySales = last7Sales.reduce((s, e) => s + Math.abs(e.quantity), 0) / 7;
        const daysLeft = avgDailySales > 0 ? Math.floor(product.stock / avgDailySales) : 999;
        return sendSuccess(res, "Stock card fetched", {
            product, ledger, totalIn: summary.totalIn, totalOut: summary.totalOut,
            avgDailySales: Math.round(avgDailySales * 10) / 10,
            daysOfStockLeft: daysLeft,
            reorderSuggested: daysLeft < 7
        });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

// Manual adjustment
export const adjustStockController = async (req: Request, res: Response) => {
    try {
        const { productId, qty, reason } = req.body;
        const product = await getProductById(productId);
        if (!product) return sendNotFound(res, "Product not found");
        const newStock = product.stock + Number(qty);
        await updateStock(productId, Number(qty));
        await addLedgerEntry({
            productId, productName: product.name, type: "adjustment",
            quantity: Number(qty), balanceAfter: newStock,
            refId: "MANUAL", refModel: "Manual", reason: reason || "Manual adjustment"
        });
        return sendSuccess(res, "Stock adjusted", { productId, qty, newStock, reason });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

// AI Smart Stock Prediction
export const getSmartPredictionController = async (_req: Request, res: Response) => {
    try {
        const [products, bills] = await Promise.all([getAllProducts(), getLast7DaysBillings()]);
        const salesMap: Record<string, number> = {};
        bills.forEach((b: any) => b.items.forEach((i: any) => {
            const pid = i.productId.toString();
            salesMap[pid] = (salesMap[pid] || 0) + i.quantity;
        }));
        const predictions = products.map((p: any) => {
            const sold7 = salesMap[p._id.toString()] || 0;
            const avgDaily = sold7 / 7;
            const daysLeft = avgDaily > 0 ? Math.floor(p.stock / avgDaily) : 999;
            const margin = p.sellingPrice - p.purchasePrice;
            const marginPct = p.purchasePrice > 0 ? Math.round((margin / p.purchasePrice) * 100) : 0;
            return {
                productId: p._id, productName: p.name, currentStock: p.stock,
                soldIn7Days: sold7, avgDailySales: Math.round(avgDaily * 10) / 10,
                daysOfStockLeft: daysLeft, reorderSuggested: daysLeft < 7,
                suggestedOrderQty: daysLeft < 7 ? Math.ceil(avgDaily * 14) : 0,
                profitMargin: margin, marginPercent: marginPct,
                category: daysLeft < 3 ? "critical" : daysLeft < 7 ? "low" : "ok"
            };
        }).sort((a, b) => a.daysOfStockLeft - b.daysOfStockLeft);
        return sendSuccess(res, "Smart prediction ready", predictions);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

// Profit analysis
export const getProfitAnalysisController = async (_req: Request, res: Response) => {
    try {
        const products = await getAllProducts();
        const analysis = products.map((p: any) => ({
            productId: p._id, name: p.name, category: p.category,
            purchasePrice: p.purchasePrice, sellingPrice: p.sellingPrice,
            margin: p.sellingPrice - p.purchasePrice,
            marginPercent: p.purchasePrice > 0 ? Math.round(((p.sellingPrice - p.purchasePrice) / p.purchasePrice) * 100) : 0,
            stockValue: p.stock * p.purchasePrice,
            potentialRevenue: p.stock * p.sellingPrice
        })).sort((a, b) => b.marginPercent - a.marginPercent);
        return sendSuccess(res, "Profit analysis ready", analysis);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};
