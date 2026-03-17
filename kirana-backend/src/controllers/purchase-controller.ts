import { Request, Response } from "express";
import { createPurchase, getAllPurchases, getPurchaseById, getLastPurchase, softDeletePurchase } from "../repository/purchase-repository";
import { updateStock, getProductById } from "../repository/product-repository";
import { addLedgerEntry } from "../repository/stock-ledger-repository";
import { createPayment } from "../repository/payment-repository";
import { updateBalance } from "../repository/balance-repository";
import { updatePendingAmount } from "../repository/supplier-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";
import { generatePurchaseNumber, generatePaymentId } from "../utils/generators";

export const createPurchaseController = async (req: Request, res: Response) => {
    try {
        const last = await getLastPurchase();
        const lastCount = last ? parseInt(last.purchaseNumber.split("-")[2] || "0") : 0;
        const purchaseNumber = generatePurchaseNumber(lastCount);
        const purchase = await createPurchase({ ...req.body, purchaseNumber });

        // For each item: add stock + ledger entry
        for (const item of purchase.items) {
            const product = await getProductById(item.productId.toString());
            const newStock = (product?.stock || 0) + item.quantity;
            await updateStock(item.productId.toString(), item.quantity);
            await addLedgerEntry({
                productId: item.productId, productName: item.productName,
                type: "purchase", quantity: item.quantity,
                balanceAfter: newStock, refId: purchaseNumber,
                refModel: "Purchase", reason: `Purchased via ${purchaseNumber}`
            });
        }

        // If supplier credit purchase → increase their pending amount
        if (purchase.paymentMode === "credit" && purchase.supplierId) {
            await updatePendingAmount(purchase.supplierId.toString(), purchase.grandTotal);
        }

        // If cash/online purchase → auto Nave entry + balance decreases
        if (["cash","online","cheque"].includes(purchase.paymentMode)) {
            await createPayment({
                paymentId: generatePaymentId(), type: "nave",
                partyType: "supplier", partyName: purchase.supplierName,
                partyId: purchase.supplierId || null,
                amount: purchase.grandTotal, paymentMode: purchase.paymentMode,
                note: `Auto: Purchase ${purchaseNumber}`, entryType: "auto"
            });
            await updateBalance(purchase.grandTotal, "nave");
            await createPurchase; // mark naveEntryCreated
            await require("../models/purchase-model.js").default.findByIdAndUpdate(purchase._id, { naveEntryCreated: true });
        }

        return sendSuccess(res, "Purchase created — stock updated", purchase, 201);
    } catch (e: any) { return sendError(res, "Failed to create purchase", e.message); }
};

export const getAllPurchasesController = async (req: Request, res: Response) => {
    try {
        const purchases = await getAllPurchases({ supplierId: req.query.supplierId, dateFrom: req.query.dateFrom, dateTo: req.query.dateTo });
        return sendSuccess(res, "Purchases fetched", purchases);
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const getPurchaseByIdController = async (req: Request, res: Response) => {
    try { const p = await getPurchaseById(req.params.id); if (!p) return sendNotFound(res); return sendSuccess(res, "Purchase fetched", p); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};

export const softDeletePurchaseController = async (req: Request, res: Response) => {
    try { const d = await softDeletePurchase(req.params.id); if (!d) return sendNotFound(res); return sendSuccess(res, "Purchase deleted", d); }
    catch (e: any) { return sendError(res, "Failed", e.message); }
};
