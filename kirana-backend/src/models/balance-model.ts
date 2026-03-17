import mongoose from "mongoose";
// Running shop balance — single document, updated in real time
const balanceSchema = new mongoose.Schema({
    currentBalance: { type: Number, default: 0 },
    // 12:00 AM snapshot of previous day closing
    todayOpening: { type: Number, default: 0 },
    lastSnapshotDate: { type: String, default: "" },  // "YYYY-MM-DD"
    totalJamaToday: { type: Number, default: 0 },
    totalNaveToday: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now }
});
export default mongoose.model("Balance", balanceSchema);
