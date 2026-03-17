import Payment from "../models/payment-model";

export const createPayment = (data: any) => Payment.create(data);
export const getAllPayments = (filters: any = {}) => {
    const q: any = { status: "active" };
    if (filters.type) q.type = filters.type;
    if (filters.partyId) q.partyId = filters.partyId;
    if (filters.dateFrom || filters.dateTo) {
        q.date = {};
        if (filters.dateFrom) q.date.$gte = new Date(filters.dateFrom);
        if (filters.dateTo) q.date.$lte = new Date(filters.dateTo);
    }
    return Payment.find(q).sort({ date: -1 });
};
export const getPaymentById = (id: string) => Payment.findOne({ _id: id, status: "active" });
export const getPaymentsByParty = (partyId: string) => Payment.find({ partyId, status: "active" }).sort({ date: -1 });
export const updatePayment = (id: string, data: any) => Payment.findByIdAndUpdate(id, data, { new: true });
export const softDeletePayment = (id: string) => Payment.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const restorePayment = (id: string) => Payment.findByIdAndUpdate(id, { status: "active", deletedAt: null }, { new: true });
export const getLast7DaysPayments = () => {
    const from = new Date(); from.setDate(from.getDate() - 6); from.setHours(0, 0, 0, 0);
    return Payment.find({ status: "active", date: { $gte: from } }).sort({ date: 1 });
};
export const getTodayPayments = () => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(); end.setHours(23, 59, 59, 999);
    return Payment.find({ status: "active", date: { $gte: start, $lte: end } });
};
