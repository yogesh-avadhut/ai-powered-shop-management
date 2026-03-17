import { Request, Response } from "express";
import { createPayment, getAllPayments, getPaymentById, updatePayment, softDeletePayment, restorePayment, getLast7DaysPayments, getTodayPayments } from "../repository/payment-repository";
import { updateBalance, getBalance, setManualBalance } from "../repository/balance-repository";
import { updatePendingBalance } from "../repository/customer-repository";
import { updatePendingAmount } from "../repository/supplier-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";
import { generatePaymentId } from "../utils/generators";

// ─────────────────────────────────────────────────────────────────────────────
// JAMA = Money IN  → balance++ 
// NAVE = Money OUT → balance--
// Customer pays → JAMA + customer pendingBalance--
// Supplier paid → NAVE + supplier pendingAmount--
// Expense       → NAVE only
// ─────────────────────────────────────────────────────────────────────────────

export const createJamaController = async (req: Request, res: Response) => {
    try {
        const { amount, partyType, partyId, partyName, paymentMode, note, date } = req.body;
        const payment = await createPayment({
            paymentId: generatePaymentId(), type: "jama",
            amount, partyType: partyType || "other", partyId: partyId || null,
            partyName, paymentMode: paymentMode || "cash",
            note, date: date ? new Date(date) : new Date(), entryType: "manual"
        });
        // Balance increases
        await updateBalance(amount, "jama");
        // If customer paid → reduce their pending balance
        if (partyType === "customer" && partyId) {
            await updatePendingBalance(partyId, -amount);
        }
        return sendSuccess(res, "Jama recorded — balance updated", payment, 201);
    } catch (e: any) { return sendError(res, "Failed to record Jama", e.message); }
};

export const createNaveController = async (req: Request, res: Response) => {
    try {
        const { amount, partyType, partyId, partyName, paymentMode, note, date } = req.body;
        const payment = await createPayment({
            paymentId: generatePaymentId(), type: "nave",
            amount, partyType: partyType || "expense", partyId: partyId || null,
            partyName, paymentMode: paymentMode || "cash",
            note, date: date ? new Date(date) : new Date(), entryType: "manual"
        });
        // Balance decreases
        await updateBalance(amount, "nave");
        // If supplier paid → reduce their pending amount
        if (partyType === "supplier" && partyId) {
            await updatePendingAmount(partyId, -amount);
        }
        return sendSuccess(res, "Nave recorded — balance updated", payment, 201);
    } catch (e: any) { return sendError(res, "Failed to record Nave", e.message); }
};

export const getCurrentBalanceController = async (_req: Request, res: Response) => {
    try {
        const balance = await getBalance();
        return sendSuccess(res, "Balance fetched", balance);
    } catch (e: any) { return sendError(res, "Failed to fetch balance", e.message); }
};

export const setManualBalanceController = async (req: Request, res: Response) => {
    try {
        const { amount } = req.body;
        const balance = await setManualBalance(Number(amount));
        return sendSuccess(res, "Balance updated manually", balance);
    } catch (e: any) { return sendError(res, "Failed to set balance", e.message); }
};

export const getAllPaymentsController = async (req: Request, res: Response) => {
    try {
        const payments = await getAllPayments({ type: req.query.type as string, partyId: req.query.partyId as string, dateFrom: req.query.dateFrom as string, dateTo: req.query.dateTo as string });
        return sendSuccess(res, "Payments fetched", payments);
    } catch (e: any) { return sendError(res, "Failed to fetch", e.message); }
};

export const getJamaController = async (req: Request, res: Response) => {
    try {
        const payments = await getAllPayments({ type: "jama", partyId: req.query.partyId as string });
        const total = payments.reduce((s, p) => s + p.amount, 0);
        return sendSuccess(res, "Jama payments fetched", { payments, total });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getNaveController = async (req: Request, res: Response) => {
    try {
        const payments = await getAllPayments({ type: "nave", partyId: req.query.partyId as string });
        const total = payments.reduce((s, p) => s + p.amount, 0);
        return sendSuccess(res, "Nave payments fetched", { payments, total });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getLast7DaysController = async (_req: Request, res: Response) => {
    try {
        const payments = await getLast7DaysPayments();
        const chart: Record<string, { jama: number; nave: number }> = {};
        payments.forEach(p => {
            const d = new Date(p.date).toLocaleDateString("en-IN");
            if (!chart[d]) chart[d] = { jama: 0, nave: 0 };
            if (p.type === "jama") chart[d].jama += p.amount;
            else chart[d].nave += p.amount;
        });
        return sendSuccess(res, "Chart data ready", { payments, chart });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getPaymentByIdController = async (req: Request, res: Response) => {
    try {
        const p = await getPaymentById(req.params.id);
        if (!p) return sendNotFound(res);
        return sendSuccess(res, "Payment fetched", p);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const softDeletePaymentController = async (req: Request, res: Response) => {
    try {
        const d = await softDeletePayment(req.params.id);
        if (!d) return sendNotFound(res);
        return sendSuccess(res, "Payment deleted", d);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const restorePaymentController = async (req: Request, res: Response) => {
    try {
        const r = await restorePayment(req.params.id);
        if (!r) return sendNotFound(res);
        return sendSuccess(res, "Payment restored", r);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};
