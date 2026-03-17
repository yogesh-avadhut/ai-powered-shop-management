import { Request, Response } from "express";
import { createCustomer, getAllCustomers, getCustomerById, getCustomerByMobile, updateCustomer, softDeleteCustomer, restoreCustomer, getDeletedCustomers, updatePendingBalance } from "../repository/customer-repository";
import { createPayment } from "../repository/payment-repository";
import { updateBalance } from "../repository/balance-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";
import { generatePaymentId } from "../utils/generators";
export const createCustomerController = async (req: Request, res: Response) => { try { const ex = await getCustomerByMobile(req.body.mobile); if (ex) return sendError(res, "Mobile already exists", "Duplicate", 400); return sendSuccess(res, "Customer created", await createCustomer(req.body), 201); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const getAllCustomersController = async (_req: Request, res: Response) => { try { return sendSuccess(res, "Customers fetched", await getAllCustomers()); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const getCustomerByIdController = async (req: Request, res: Response) => { try { const c = await getCustomerById(req.params.id); if (!c) return sendNotFound(res); return sendSuccess(res, "Customer fetched", c); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const updateCustomerController = async (req: Request, res: Response) => { try { const u = await updateCustomer(req.params.id, req.body); if (!u) return sendNotFound(res); return sendSuccess(res, "Updated", u); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const softDeleteCustomerController = async (req: Request, res: Response) => { try { const d = await softDeleteCustomer(req.params.id); if (!d) return sendNotFound(res); return sendSuccess(res, "Deleted", d); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const restoreCustomerController = async (req: Request, res: Response) => { try { const r = await restoreCustomer(req.params.id); if (!r) return sendNotFound(res); return sendSuccess(res, "Restored", r); } catch (e: any) { return sendError(res, "Failed", e.message); } };
export const getDeletedCustomersController = async (_req: Request, res: Response) => { try { return sendSuccess(res, "Deleted customers", await getDeletedCustomers()); } catch (e: any) { return sendError(res, "Failed", e.message); } };
// Customer pays → pending-- + auto Jama + balance++
export const recordCustomerPaymentController = async (req: Request, res: Response) => {
    try {
        const { amount, paymentMode, note } = req.body;
        const customer = await getCustomerById(req.params.id);
        if (!customer) return sendNotFound(res, "Customer not found");
        await updatePendingBalance(req.params.id, -Number(amount));
        const payment = await createPayment({ paymentId: generatePaymentId(), type: "jama", partyType: "customer", partyId: req.params.id, partyName: customer.name, amount: Number(amount), paymentMode: paymentMode || "cash", note: note || "Customer payment", entryType: "auto" });
        await updateBalance(Number(amount), "jama");
        const updated = await getCustomerById(req.params.id);
        return sendSuccess(res, "Payment recorded — balance updated", { payment, customer: updated });
    } catch (e: any) { return sendError(res, "Failed", e.message); }
};
