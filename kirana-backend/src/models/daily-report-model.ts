import mongoose from "mongoose";
const dailyReportSchema = new mongoose.Schema({
    date: { type: Date, required: true, unique: true },
    totalSales: { type: Number, default: 0 },
    totalBills: { type: Number, default: 0 },
    totalCash: { type: Number, default: 0 },
    totalCredit: { type: Number, default: 0 },
    totalOnline: { type: Number, default: 0 },
    totalExpenses: { type: Number, default: 0 },
    totalPurchases: { type: Number, default: 0 },
    totalReturns: { type: Number, default: 0 },
    openingBalance: { type: Number, default: 0 },
    closingBalance: { type: Number, default: 0 },
    topProducts: [{ productId: mongoose.Schema.Types.ObjectId, productName: String, qtySold: Number, revenue: Number }],
    aiInsights: { type: String, default: "" },
    createdBy: { type: String, default: "system" }
}, { timestamps: true });
export default mongoose.model("DailyReport", dailyReportSchema);
