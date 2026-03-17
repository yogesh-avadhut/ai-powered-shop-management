import Billing from "../models/billing-model";
export const createBilling = (data: any) => Billing.create(data);
export const getAllBillings = (filters: any = {}) => {
    const q: any = { status: "active" };
    if (filters.customerId) q.customerId = filters.customerId;
    if (filters.paymentType) q.paymentType = filters.paymentType;
    if (filters.paymentStatus) q.paymentStatus = filters.paymentStatus;
    if (filters.dateFrom || filters.dateTo) { q.createdAt = {}; if (filters.dateFrom) q.createdAt.$gte = new Date(filters.dateFrom); if (filters.dateTo) q.createdAt.$lte = new Date(filters.dateTo); }
    if (filters.search) q.$or = [{ billNumber: { $regex: filters.search, $options: "i" } }, { customerName: { $regex: filters.search, $options: "i" } }, { customerMobile: { $regex: filters.search, $options: "i" } }];
    return Billing.find(q).sort({ createdAt: -1 });
};
export const getBillingById = (id: string) => Billing.findOne({ _id: id, status: "active" });
export const getLastBilling = () => Billing.findOne({ status: "active" }).sort({ createdAt: -1 });
export const updateBilling = (id: string, data: any) => Billing.findByIdAndUpdate(id, data, { new: true });
export const softDeleteBilling = (id: string) => Billing.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const restoreBilling = (id: string) => Billing.findByIdAndUpdate(id, { status: "active", deletedAt: null }, { new: true });
export const getDeletedBillings = () => Billing.find({ status: "deleted" });
export const getTodayBillings = () => {
    const start = new Date(); start.setHours(0,0,0,0);
    const end = new Date(); end.setHours(23,59,59,999);
    return Billing.find({ status: "active", createdAt: { $gte: start, $lte: end } });
};
export const getLast7DaysBillings = () => {
    const from = new Date(); from.setDate(from.getDate()-6); from.setHours(0,0,0,0);
    return Billing.find({ status: "active", createdAt: { $gte: from } }).sort({ createdAt: 1 });
};
