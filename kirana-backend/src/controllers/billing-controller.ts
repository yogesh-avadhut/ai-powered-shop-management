import { Request, Response } from "express";
import { createBilling, getAllBillings, getBillingById, updateBilling, softDeleteBilling, restoreBilling, getDeletedBillings, getLastBilling, getTodayBillings, getLast7DaysBillings } from "../repository/billing-repository";
import { updateStock, getProductById } from "../repository/product-repository";
import { updatePendingBalance } from "../repository/customer-repository";
import { addLedgerEntry } from "../repository/stock-ledger-repository";
import { createPayment } from "../repository/payment-repository";
import { updateBalance } from "../repository/balance-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";
import { generateBillNumber, generatePaymentId } from "../utils/generators";

export const createBillingController = async (req: Request, res: Response) => {
    try {
        const last = await getLastBilling();
        const lastCount = last ? parseInt(last.billNumber.split("-")[2] || "0") : 0;
        const billNumber = generateBillNumber("BILL", lastCount);
        const bill = await createBilling({ ...req.body, billNumber });

        // For each item: deduct stock + write ledger entry
        for (const item of bill.items) {
            const product = await getProductById(item.productId.toString());
            const newStock = (product?.stock || 0) - item.quantity;
            await updateStock(item.productId.toString(), -item.quantity);
            await addLedgerEntry({
                productId: item.productId, productName: item.productName,
                type: "sale", quantity: -item.quantity,
                balanceAfter: newStock, refId: billNumber,
                refModel: "Billing", reason: `Sold via bill ${billNumber}`
            });
        }

        // Credit amount → customer pending increases (they owe us more)
        if (bill.creditAmount > 0 && bill.customerId) {
            await updatePendingBalance(bill.customerId.toString(), bill.creditAmount);
        }

        // Cash/online amount → Jama entry auto-created + balance increases
        const cashIn = (bill.cashAmount || 0) + (bill.onlineAmount || 0);
        if (cashIn > 0) {
            await createPayment({
                paymentId: generatePaymentId(), type: "jama",
                partyType: "sale", partyName: bill.customerName,
                partyId: bill.customerId || null,
                amount: cashIn, paymentMode: bill.cashAmount > 0 ? "cash" : "online",
                note: `Auto: Sale bill ${billNumber}`, entryType: "auto"
            });
            await updateBalance(cashIn, "jama");
        }

        return sendSuccess(res, "Bill created successfully", bill, 201);
    } catch (e: any) { return sendError(res, "Failed to create bill", e.message); }
};

export const getAllBillingsController = async (req: Request, res: Response) => {
    try {
        const bills = await getAllBillings({ search: req.query.search, paymentType: req.query.paymentType, paymentStatus: req.query.paymentStatus, dateFrom: req.query.dateFrom, dateTo: req.query.dateTo, customerId: req.query.customerId });
        return sendSuccess(res, "Bills fetched", bills);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getBillingByIdController = async (req: Request, res: Response) => {
    try { const b = await getBillingById(req.params.id); if (!b) return sendNotFound(res); return sendSuccess(res, "Bill fetched", b); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const updateBillingController = async (req: Request, res: Response) => {
    try { const u = await updateBilling(req.params.id, req.body); if (!u) return sendNotFound(res); return sendSuccess(res, "Bill updated", u); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const softDeleteBillingController = async (req: Request, res: Response) => {
    try { const d = await softDeleteBilling(req.params.id); if (!d) return sendNotFound(res); return sendSuccess(res, "Bill deleted", d); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const restoreBillingController = async (req: Request, res: Response) => {
    try { const r = await restoreBilling(req.params.id); if (!r) return sendNotFound(res); return sendSuccess(res, "Bill restored", r); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getDeletedBillingsController = async (_req: Request, res: Response) => {
    try { return sendSuccess(res, "Deleted bills", await getDeletedBillings()); } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getTodayBillingsController = async (_req: Request, res: Response) => {
    try {
        const bills = await getTodayBillings();
        const totalSales = bills.reduce((s, b) => s + b.grandTotal, 0);
        return sendSuccess(res, "Today's bills", { bills, totalSales, count: bills.length });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getLast7DaysBillingsController = async (_req: Request, res: Response) => {
    try {
        const bills = await getLast7DaysBillings();
        const histogram: Record<string, number> = {};
        bills.forEach(b => { const d = new Date(b.createdAt).toLocaleDateString("en-IN"); histogram[d] = (histogram[d] || 0) + b.grandTotal; });
        return sendSuccess(res, "Last 7 days", { bills, histogram });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};
