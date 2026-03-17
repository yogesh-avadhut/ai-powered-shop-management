import { Request, Response } from "express";
import {
    createReturnItem,
    getAllReturnItems,
    getReturnItemById,
    softDeleteReturnItem,
    restoreReturnItem,
    getLastReturnItem,
    getLast7DaysReturns,
    updateReturnItem
} from "../repository/return-item-repository";
import { updateStock, getProductById } from "../repository/product-repository";
import { addLedgerEntry } from "../repository/stock-ledger-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";
import { generateReturnNumber } from "../utils/generators";

export const createReturnItemController = async (req: Request, res: Response) => {
    try {
        const last = await getLastReturnItem();
        const lastCount = last ? parseInt(last.returnNumber.split("-")[2] || "0") : 0;
        const returnNumber = generateReturnNumber(lastCount);
        const ret = await createReturnItem({ ...req.body, returnNumber });

        for (const item of ret.items) {
            const p = await getProductById(item.productId.toString());
            const ns = (p?.stock || 0) + item.quantity;

            await updateStock(item.productId.toString(), item.quantity);
            await addLedgerEntry({
                productId: item.productId,
                productName: item.productName,
                type: "return",
                quantity: item.quantity,
                balanceAfter: ns,
                refId: returnNumber,
                refModel: "ReturnItem",
                reason: `Return ${returnNumber}`
            });
        }

        return sendSuccess(res, "Return created", ret, 201);
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};

export const getAllReturnItemsController = async (_req: Request, res: Response) => {
    try {
        return sendSuccess(res, "Returns fetched", await getAllReturnItems());
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};

export const getReturnItemByIdController = async (req: Request, res: Response) => {
    try {
        const r = await getReturnItemById(req.params.id);
        if (!r) return sendNotFound(res);
        return sendSuccess(res, "Return fetched", r);
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};

export const updateReturnItemController = async (req: Request, res: Response) => {
    try {
        const updated = await updateReturnItem(req.params.id, req.body);
        if (!updated) return sendNotFound(res);
        return sendSuccess(res, "Return updated", updated);
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};

export const softDeleteReturnItemController = async (req: Request, res: Response) => {
    try {
        const d = await softDeleteReturnItem(req.params.id);
        if (!d) return sendNotFound(res);
        return sendSuccess(res, "Deleted", d);
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};

export const restoreReturnItemController = async (req: Request, res: Response) => {
    try {
        const r = await restoreReturnItem(req.params.id);
        if (!r) return sendNotFound(res);
        return sendSuccess(res, "Restored", r);
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};

export const getLast7DaysReturnsController = async (_req: Request, res: Response) => {
    try {
        const data = await getLast7DaysReturns();
        return sendSuccess(res, "Last 7 days returns fetched", data);
    } catch (e: any) {
        return sendError(res, "Failed", e.message);
    }
};