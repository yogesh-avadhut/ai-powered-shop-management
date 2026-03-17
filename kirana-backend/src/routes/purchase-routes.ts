import { Router } from "express";
import { createPurchaseController, getAllPurchasesController, getPurchaseByIdController, softDeletePurchaseController } from "../controllers/purchase-controller";
const r = Router();
r.post("/purchases", createPurchaseController);
r.get("/purchases", getAllPurchasesController);
r.get("/purchases/:id", getPurchaseByIdController);
r.delete("/purchases/:id", softDeletePurchaseController);
export default r;
