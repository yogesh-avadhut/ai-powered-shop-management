import express from "express";
import {
    createStickyNoteController, getAllStickyNotesController, deleteStickyNoteController
} from "../controllers/sticky-note-controller";

const stickyNoteRouter = express.Router();

stickyNoteRouter.post("/sticky-notes", createStickyNoteController);
stickyNoteRouter.get("/sticky-notes", getAllStickyNotesController);
stickyNoteRouter.delete("/sticky-notes/:id", deleteStickyNoteController);

export default stickyNoteRouter;
