import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    mobile: { type: String, required: true },
    // password: { type: String, required: true },  // uncomment for auth
    role: { type: String, enum: ["super_admin","admin","cashier"], default: "cashier" },
    status: { type: String, enum: ["active","deleted"], default: "active" },
    createdBy: { type: String, default: "system" },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("User", userSchema);
