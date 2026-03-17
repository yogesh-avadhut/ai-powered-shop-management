import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cron from "node-cron";
import connectDb from "./config/db";
import productRoutes from "./routes/product-routes";
import customerRoutes from "./routes/customer-routes";
import supplierRoutes from "./routes/supplier-routes";
import billingRoutes from "./routes/billing-routes";
import purchaseRoutes from "./routes/purchase-routes";
import paymentRoutes from "./routes/payment-routes";
import inventoryRoutes from "./routes/inventory-routes";
import reportRoutes from "./routes/report-routes";
import miscRoutes from "./routes/misc-routes";
import qrRoutes from "./routes/qr-routes";
import aiRoutes from "./routes/ai-routes";


dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// ─── JWT middleware (uncomment to enable auth) ────────────────────────────────
// import { verifyToken } from "./middleware/auth-middleware.js";
// app.use("/api", verifyToken);

app.use("/api", productRoutes);
app.use("/api", customerRoutes);
app.use("/api", supplierRoutes);
app.use("/api", billingRoutes);
app.use("/api", purchaseRoutes);
app.use("/api", paymentRoutes);
app.use("/api", inventoryRoutes);
app.use("/api", reportRoutes);
app.use("/api", miscRoutes);
app.use("/api", qrRoutes);
app.use("/api", aiRoutes);

app.get("/", (_req, res) => res.json({ status: "OK", shop: process.env.SHOP_NAME, version: "2.0.0" }));

// ─── 12:00 AM snapshot — balance auto-resets for new day ─────────────────────
cron.schedule("0 0 * * *", async () => {
    const { updateBalance } = await import("./repository/balance-repository");
    await updateBalance(0, "jama"); // triggers day-change snapshot logic
    console.log("12:00 AM — balance snapshot saved");
});

connectDb().then(() => {
    app.listen(PORT, () => { console.log(`Server running on http://localhost:${PORT}`); console.log(`Shop: ${process.env.SHOP_NAME}`); });
}).catch(err => { console.error("DB connection failed:", err); process.exit(1); });

export default app;
