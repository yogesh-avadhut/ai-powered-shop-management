import ReturnItem from "../models/return-item-model";
export const createReturnItem = (data: any) => ReturnItem.create(data);
export const getAllReturnItems = () => ReturnItem.find({ status: "active" }).sort({ createdAt: -1 });
export const getReturnItemById = (id: string) => ReturnItem.findOne({ _id: id, status: "active" });
export const updateReturnItem = (id: string, data: any) => ReturnItem.findByIdAndUpdate(id, data, { new: true });
export const softDeleteReturnItem = (id: string) => ReturnItem.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const restoreReturnItem = (id: string) => ReturnItem.findByIdAndUpdate(id, { status: "active", deletedAt: null }, { new: true });
export const getLastReturnItem = () => ReturnItem.findOne({ status: "active" }).sort({ createdAt: -1 });

export const getLast7DaysReturns = () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return ReturnItem.find({
        status: "active",
        createdAt: { $gte: sevenDaysAgo }
    }).sort({ createdAt: -1 });
};