import { Request, Response } from "express";
import { createStickyNote, getAllStickyNotes, deleteStickyNote } from "../repository/sticky-note-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";

export const createStickyNoteController = async (req: Request, res: Response) => {
    try {
        const note = await createStickyNote(req.body);
        return sendSuccess(res, "Sticky note created", note, 201);
    } catch (error: any) {
        return sendError(res, "Failed to create sticky note", error.message);
    }
};

export const getAllStickyNotesController = async (req: Request, res: Response) => {
    try {
        const notes = await getAllStickyNotes();
        return sendSuccess(res, "Sticky notes fetched", notes);
    } catch (error: any) {
        return sendError(res, "Failed to fetch sticky notes", error.message);
    }
};

export const deleteStickyNoteController = async (req: Request, res: Response) => {
    try {
        const deleted = await deleteStickyNote(req.params.id);
        if (!deleted) return sendNotFound(res, "Sticky note not found");
        return sendSuccess(res, "Sticky note deleted", deleted);
    } catch (error: any) {
        return sendError(res, "Failed to delete sticky note", error.message);
    }
};
