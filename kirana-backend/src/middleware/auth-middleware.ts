import { Request, Response, NextFunction } from "express";
// import jwt from "jsonwebtoken";
// export interface AuthRequest extends Request { user?: { id: string; role: string; name: string }; }
// export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
//     const token = req.headers["authorization"]?.split(" ")[1];
//     if (!token) return res.status(401).json({ error: true, message: "Token missing" });
//     try { req.user = jwt.verify(token, process.env.JWT_SECRET || "secret") as any; next(); }
//     catch { return res.status(403).json({ error: true, message: "Invalid token" }); }
// };
// export const requireRole = (...roles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => {
//     if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: true, message: "Forbidden" });
//     next();
// };
export const verifyToken = (_req: Request, _res: Response, next: NextFunction) => next();
export const requireRole = (..._roles: string[]) => (_req: Request, _res: Response, next: NextFunction) => next();
