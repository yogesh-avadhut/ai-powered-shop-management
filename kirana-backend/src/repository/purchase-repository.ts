import Purchase from "../models/purchase-model";
export const createPurchase = (data: any) => Purchase.create(data);
export const getAllPurchases = (filters: any = {}) => {
    const q: any = { status: "active" };
    if (filters.supplierId) q.supplierId = filters.supplierId;
    if (filters.dateFrom || filters.dateTo) { q.createdAt = {}; if (filters.dateFrom) q.createdAt.$gte = new Date(filters.dateFrom); if (filters.dateTo) q.createdAt.$lte = new Date(filters.dateTo); }
    return Purchase.find(q).sort({ createdAt: -1 });
};
export const getPurchaseById = (id: string) => Purchase.findOne({ _id: id, status: "active" });
export const getLastPurchase = () => Purchase.findOne({ status: "active" }).sort({ createdAt: -1 });
export const softDeletePurchase = (id: string) => Purchase.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const getTodayPurchases = () => {
    const start = new Date(); start.setHours(0,0,0,0);
    const end = new Date(); end.setHours(23,59,59,999);
    return Purchase.find({ status: "active", createdAt: { $gte: start, $lte: end } });
};
