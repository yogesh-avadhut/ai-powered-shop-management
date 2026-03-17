import mongoose from "mongoose";
// Every stock movement (IN or OUT) per product is recorded here
const stockLedgerSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true },
    type: { type: String, enum: ["purchase","sale","adjustment","return"], required: true },
    // positive = IN, negative = OUT
    quantity: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    refId: { type: String, default: "" },       // billNumber or purchaseNumber
    refModel: { type: String, default: "" },    // "Billing" | "Purchase" | "Manual"
    reason: { type: String, default: "" },
    createdBy: { type: String, default: "system" }
}, { timestamps: true });
export default mongoose.model("StockLedger", stockLedgerSchema);
