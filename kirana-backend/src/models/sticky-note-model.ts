import mongoose from "mongoose";
const stickyNoteSchema = new mongoose.Schema({
    content: { type: String, required: true },
    color: { type: String, default: "#FEF3C7" },
    createdBy: { type: String, default: "system" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("StickyNote", stickyNoteSchema);
