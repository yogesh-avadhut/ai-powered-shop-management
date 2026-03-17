import mongoose from "mongoose";
const returnItemSchema = new mongoose.Schema({
    returnNumber: { type: String, required: true, unique: true },
    billId: { type: mongoose.Schema.Types.ObjectId, ref: "Billing", required: true },
    billNumber: { type: String, required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
    customerName: { type: String, default: "" },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        productName: String, quantity: Number, sellingPrice: Number, totalPrice: Number
    }],
    totalReturnAmount: { type: Number, required: true },
    refundMethod: { type: String, enum: ["cash","account_adjustment","product_exchange"], default: "cash" },
    reason: { type: String, default: "" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("ReturnItem", returnItemSchema);
