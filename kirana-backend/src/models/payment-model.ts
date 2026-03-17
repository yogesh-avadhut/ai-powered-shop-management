import mongoose from "mongoose";
// Pure cash register — Jama (IN) and Nave (OUT)
const paymentSchema = new mongoose.Schema({
    paymentId: { type: String, required: true, unique: true },
    date: { type: Date, required: true, default: Date.now },
    type: { type: String, enum: ["jama","nave"], required: true },
    // Who / what is the money from or to
    partyType: { type: String, enum: ["customer","supplier","expense","sale","other"], default: "other" },
    partyId: { type: mongoose.Schema.Types.ObjectId, default: null },
    partyName: { type: String, default: "" },
    amount: { type: Number, required: true },
    paymentMode: { type: String, enum: ["cash","online","cheque","credit"], default: "cash" },
    note: { type: String, default: "" },
    // auto = created automatically by system, manual = user entered
    entryType: { type: String, enum: ["auto","manual"], default: "manual" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("Payment", paymentSchema);
