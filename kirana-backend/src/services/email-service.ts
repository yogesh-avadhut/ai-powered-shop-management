import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendBillEmail = async (to: string, billNumber: string, billHtml: string) => {
    await transporter.sendMail({
        from: `"${process.env.SHOP_NAME}" <${process.env.EMAIL_USER}>`,
        to,
        subject: `Your Bill - ${billNumber} | New Gurukrupa Kirana Stores Barshi`,
        html: billHtml
    });
};

export const sendLowStockAlert = async (to: string, products: any[]) => {
    const rows = products.map(p =>
        `<tr><td>${p.name}</td><td>${p.stock}</td><td>${p.lowStockAlert}</td></tr>`
    ).join("");
    await transporter.sendMail({
        from: `"${process.env.SHOP_NAME}" <${process.env.EMAIL_USER}>`,
        to,
        subject: "⚠️ Low Stock Alert | Kirana Store",
        html: `<h2>Low Stock Alert</h2><table border="1"><tr><th>Product</th><th>Current Stock</th><th>Alert Level</th></tr>${rows}</table>`
    });
};
