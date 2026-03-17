import multer from "multer";
import path from "path";
import fs from "fs";
const uploadDir = "uploads/products";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => cb(null, `product-${Date.now()}${path.extname(file.originalname)}`)
});
const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    ["image/jpeg","image/png","image/webp","image/jpg"].includes(file.mimetype) ? cb(null, true) : cb(new Error("Only images allowed"));
};
export const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
