import { Router, Request, Response } from "express";
import { generateQRCode, calculateWeightPrice } from "../services/qr-service";
import { readWeightFromScale } from "../services/serial-port-service";
import { sendSuccess, sendError } from "../utils/response";
const r = Router();
r.get("/weight/read", async (_req: Request, res: Response) => { try { const w = await readWeightFromScale(); return sendSuccess(res, w ? "Weight read" : "Scale not responding", { weight: w }); } catch (e: any) { return sendError(res, "Failed", e.message); } });
r.post("/qr/generate", async (req: Request, res: Response) => { try { const { productName, weight, unit, pricePerKg } = req.body; const price = calculateWeightPrice(pricePerKg, weight); const qrCode = await generateQRCode({ productName, weight, unit: unit || "g", price, shopName: process.env.SHOP_NAME || "New Gurukrupa Kirana Stores Barshi", date: new Date().toLocaleDateString("en-IN") }); return sendSuccess(res, "QR generated", { qrCode, price, weight }); } catch (e: any) { return sendError(res, "Failed", e.message); } });
export default r;
