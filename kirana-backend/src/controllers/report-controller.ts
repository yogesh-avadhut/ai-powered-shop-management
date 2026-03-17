import { Request, Response } from "express";
import { createOrUpdateDailyReport, getDailyReport, getReportsByRange } from "../repository/report-repository";
import { getTodayBillings, getLast7DaysBillings } from "../repository/billing-repository";
import { getLast7DaysPayments } from "../repository/payment-repository";
import { getBalance } from "../repository/balance-repository";
import { sendSuccess, sendError } from "../utils/response";
export const getDashboardKPIController = async (_req: Request, res: Response) => {
    try {
        const [todayBills, last7Bills, last7Pays, balance] = await Promise.all([getTodayBillings(), getLast7DaysBillings(), getLast7DaysPayments(), getBalance()]);
        const todaySales = todayBills.reduce((s, b) => s + b.grandTotal, 0);
        const todayCredit = todayBills.reduce((s, b) => s + (b.creditAmount || 0), 0);
        const histogram: Record<string, number> = {};
        last7Bills.forEach(b => { const d = new Date(b.createdAt).toLocaleDateString("en-IN"); histogram[d] = (histogram[d] || 0) + b.grandTotal; });
        const payChart: Record<string, { jama: number; nave: number }> = {};
        last7Pays.forEach(p => { const d = new Date(p.date).toLocaleDateString("en-IN"); if (!payChart[d]) payChart[d] = { jama: 0, nave: 0 }; if (p.type === "jama") payChart[d].jama += p.amount; else payChart[d].nave += p.amount; });
        return sendSuccess(res, "KPI ready", { todaySales, todayBillCount: todayBills.length, todayCreditGiven: todayCredit, currentBalance: balance.currentBalance, todayOpening: balance.todayOpening, totalJamaToday: balance.totalJamaToday, totalNaveToday: balance.totalNaveToday, salesHistogram: histogram, paymentChart: payChart });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};
export const generateDailyReportController = async (_req: Request, res: Response) => {
    try {
        const bills = await getTodayBillings(); const balance = await getBalance();
        const totalSales = bills.reduce((s, b) => s + b.grandTotal, 0);
        const totalCash = bills.reduce((s, b) => s + (b.cashAmount || 0), 0);
        const totalCredit = bills.reduce((s, b) => s + (b.creditAmount || 0), 0);
        const totalOnline = bills.reduce((s, b) => s + (b.onlineAmount || 0), 0);
        const productMap: Record<string, any> = {};
        bills.forEach(b => b.items.forEach((i: any) => { const pid = i.productId.toString(); if (!productMap[pid]) productMap[pid] = { productName: i.productName, qtySold: 0, revenue: 0 }; productMap[pid].qtySold += i.quantity; productMap[pid].revenue += i.totalPrice; }));
        const topProducts = Object.entries(productMap).map(([productId, v]) => ({ productId, ...v })).sort((a: any, b: any) => b.revenue - a.revenue).slice(0, 5);
        const report = await createOrUpdateDailyReport(new Date(), { totalSales, totalBills: bills.length, totalCash, totalCredit, totalOnline, topProducts, openingBalance: balance.todayOpening, closingBalance: balance.currentBalance, aiInsights: `${bills.length} bills today. Revenue ₹${totalSales.toFixed(0)}.` });
        return sendSuccess(res, "Daily report generated", report);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};
export const getDailyReportController = async (req: Request, res: Response) => { try { return sendSuccess(res, "Report", await getDailyReport(req.query.date ? new Date(req.query.date as string) : new Date())); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const getReportsByRangeController = async (req: Request, res: Response) => { try { return sendSuccess(res, "Reports", await getReportsByRange(new Date(req.query.from as string), new Date(req.query.to as string))); } catch (e: any) { return sendError(res, "Failed", e.message); } };
