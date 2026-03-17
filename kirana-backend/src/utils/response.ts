import { Response } from "express";
export const sendSuccess = (res: Response, message: string, data: any, status = 200) =>
    res.status(status).json({ error: false, message, data });
export const sendError = (res: Response, message: string, errorMessage: string, status = 500) =>
    res.status(status).json({ error: true, message, errorMessage });
export const sendNotFound = (res: Response, message = "Record not found") =>
    res.status(404).json({ error: true, message });
