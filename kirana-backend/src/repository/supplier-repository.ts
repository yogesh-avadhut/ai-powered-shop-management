import Supplier from "../models/supplier-model";
export const createSupplier = (data: any) => Supplier.create(data);
export const getAllSuppliers = () => Supplier.find({ status: "active" }).sort({ createdAt: -1 });
export const getSupplierById = (id: string) => Supplier.findOne({ _id: id, status: "active" });
export const updateSupplier = (id: string, data: any) => Supplier.findByIdAndUpdate(id, data, { new: true });
export const softDeleteSupplier = (id: string) => Supplier.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const restoreSupplier = (id: string) => Supplier.findByIdAndUpdate(id, { status: "active", deletedAt: null }, { new: true });
export const getDeletedSuppliers = () => Supplier.find({ status: "deleted" });
export const updatePendingAmount = (id: string, amount: number) => Supplier.findByIdAndUpdate(id, { $inc: { pendingAmount: amount } }, { new: true });
