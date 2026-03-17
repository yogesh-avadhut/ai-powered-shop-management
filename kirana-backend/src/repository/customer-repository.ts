import Customer from "../models/customer-model";
export const createCustomer = (data: any) => Customer.create(data);
export const getAllCustomers = () => Customer.find({ status: "active" }).sort({ createdAt: -1 });
export const getCustomerById = (id: string) => Customer.findOne({ _id: id, status: "active" });
export const getCustomerByMobile = (mobile: string) => Customer.findOne({ mobile, status: "active" });
export const updateCustomer = (id: string, data: any) => Customer.findByIdAndUpdate(id, data, { new: true });
export const softDeleteCustomer = (id: string) => Customer.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const restoreCustomer = (id: string) => Customer.findByIdAndUpdate(id, { status: "active", deletedAt: null }, { new: true });
export const getDeletedCustomers = () => Customer.find({ status: "deleted" });
// pendingBalance++ on credit sale, -- on payment
export const updatePendingBalance = (id: string, amount: number) => Customer.findByIdAndUpdate(id, { $inc: { pendingBalance: amount } }, { new: true });
