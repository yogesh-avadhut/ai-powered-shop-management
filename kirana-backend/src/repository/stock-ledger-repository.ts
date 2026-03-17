import StockLedger from "../models/stock-ledger-model";

export const addLedgerEntry = (data: any) => StockLedger.create(data);

export const getLedgerByProduct = (productId: string) =>
    StockLedger.find({ productId }).sort({ createdAt: -1 });

export const getLedgerByProductPaginated = (productId: string, limit = 50) =>
    StockLedger.find({ productId }).sort({ createdAt: -1 }).limit(limit);

export const getStockSummaryByProduct = async (productId: string) => {
    const entries = await StockLedger.find({ productId });
    const totalIn = entries.filter(e => e.quantity > 0).reduce((s, e) => s + e.quantity, 0);
    const totalOut = entries.filter(e => e.quantity < 0).reduce((s, e) => s + Math.abs(e.quantity), 0);
    return { totalIn, totalOut, entries };
};

export const getLast7DaysSales = async (productId: string) => {
    const from = new Date(); from.setDate(from.getDate() - 6); from.setHours(0, 0, 0, 0);
    return StockLedger.find({ productId, type: "sale", createdAt: { $gte: from } });
};
