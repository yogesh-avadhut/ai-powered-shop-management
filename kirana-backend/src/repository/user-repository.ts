import User from "../models/user-model";
export const createUser = (data: any) => User.create(data);
export const getAllUsers = () => User.find({ status: "active" }).sort({ createdAt: -1 });
export const getUserById = (id: string) => User.findOne({ _id: id, status: "active" });
export const getUserByEmail = (email: string) => User.findOne({ email, status: "active" });
export const updateUser = (id: string, data: any) => User.findByIdAndUpdate(id, data, { new: true });
export const softDeleteUser = (id: string) => User.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
export const restoreUser = (id: string) => User.findByIdAndUpdate(id, { status: "active", deletedAt: null }, { new: true });
export const getDeletedUsers = () => User.find({ status: "deleted" });
