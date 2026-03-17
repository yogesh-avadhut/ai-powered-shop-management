import mongoose from "mongoose";
const purchaseItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    barcode: { type: String, default: "" },
    unit: { type: String, default: "kg" },
    quantity: { type: Number, required: true },
    purchasePrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true }
}, { _id: false });
const purchaseSchema = new mongoose.Schema({
    purchaseNumber: { type: String, required: true, unique: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },
    supplierName: { type: String, default: "Cash Purchase" },
    items: [purchaseItemSchema],
    grandTotal: { type: Number, required: true },
    paymentMode: { type: String, enum: ["cash","credit","online","cheque"], default: "cash" },
    // auto Nave entry created when cash/online
    naveEntryCreated: { type: Boolean, default: false },
    note: { type: String, default: "" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Purchase", purchaseSchema);
