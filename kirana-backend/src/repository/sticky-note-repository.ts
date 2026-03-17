import StickyNote from "../models/sticky-note-model";
export const createStickyNote = (data: any) => StickyNote.create(data);
export const getAllStickyNotes = () => StickyNote.find({ status: "active" }).sort({ createdAt: -1 });
export const deleteStickyNote = (id: string) => StickyNote.findByIdAndUpdate(id, { status: "deleted", deletedAt: new Date() }, { new: true });
