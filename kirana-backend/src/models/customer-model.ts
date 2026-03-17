import mongoose from "mongoose";
const customerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    altMobile: { type: String, default: "" },
    address: { type: String, default: "" },
    email: { type: String, default: "" },
    pendingBalance: { type: Number, default: 0 },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Customer", customerSchema);
