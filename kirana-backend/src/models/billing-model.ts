import mongoose from "mongoose";
const billItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    barcode: { type: String, default: "" },
    unit: { type: String, default: "piece" },
    quantity: { type: Number, required: true },
    weight: { type: Number, default: 0 },
    sellingPrice: { type: Number, required: true },
    purchasePrice: { type: Number, default: 0 },
    discountPercent: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    taxPercent: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true }
}, { _id: false });
const billingSchema = new mongoose.Schema({
    billNumber: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
    customerName: { type: String, default: "Walk-in Customer" },
    customerMobile: { type: String, default: "" },
    items: [billItemSchema],
    subtotal: { type: Number, required: true },
    totalDiscount: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    cashAmount: { type: Number, default: 0 },
    creditAmount: { type: Number, default: 0 },
    onlineAmount: { type: Number, default: 0 },
    paymentType: { type: String, enum: ["cash","credit","online","mixed"], default: "cash" },
    paymentStatus: { type: String, enum: ["paid","partial","credit"], default: "paid" },
    note: { type: String, default: "" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Billing", billingSchema);
