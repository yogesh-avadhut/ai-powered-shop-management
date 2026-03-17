import mongoose from "mongoose";
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    listNumber: { type: Number, required: true },
    category: { type: String, default: "" },
    barcode: { type: String, default: "" },
    hsnCode: { type: String, default: "" },
    unit: { type: String, default: "kg" },
    isWeightBased: { type: Boolean, default: false },
    purchasePrice: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    mrp: { type: Number, default: 0 },
    taxPercent: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    lowStockAlert: { type: Number, default: 5 },
    imageUrl: { type: String, default: "" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Product", productSchema);
