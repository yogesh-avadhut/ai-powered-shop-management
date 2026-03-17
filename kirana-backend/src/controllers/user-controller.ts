import { Request, Response } from "express";
import {
    createUser, getAllUsers, getUserById,
    updateUser, softDeleteUser, restoreUser, getDeletedUsers
} from "../repository/user-repository";
import { sendSuccess, sendError, sendNotFound } from "../utils/response";

// ─── JWT Login (uncomment when enabling auth) ──────────────────────────────────
// import jwt from "jsonwebtoken";
// import bcrypt from "bcryptjs";
// const JWT_SECRET = process.env.JWT_SECRET || "secret";

// export const loginController = async (req: Request, res: Response) => {
//     try {
//         const { email, password } = req.body;
//         const user = await getUserByEmail(email);
//         if (!user) return sendError(res, "Invalid credentials", "User not found", 401);
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) return sendError(res, "Invalid credentials", "Wrong password", 401);
//         const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
//         return sendSuccess(res, "Login successful", { token, user });
//     } catch (error: any) {
//         return sendError(res, "Login failed", error.message);
//     }
// };

export const createUserController = async (req: Request, res: Response) => {
    try {
        // const hashedPassword = await bcrypt.hash(req.body.password, 10);  // uncomment for auth
        const user = await createUser(req.body);
        return sendSuccess(res, "User created successfully", user, 201);
    } catch (error: any) {
        return sendError(res, "Failed to create user", error.message);
    }
};

export const getAllUsersController = async (req: Request, res: Response) => {
    try {
        const users = await getAllUsers();
        return sendSuccess(res, "Users fetched successfully", users);
    } catch (error: any) {
        return sendError(res, "Failed to fetch users", error.message);
    }
};

export const getUserByIdController = async (req: Request, res: Response) => {
    try {
        const user = await getUserById(req.params.id);
        if (!user) return sendNotFound(res, "User not found");
        return sendSuccess(res, "User fetched successfully", user);
    } catch (error: any) {
        return sendError(res, "Failed to fetch user", error.message);
    }
};

export const updateUserController = async (req: Request, res: Response) => {
    try {
        const updated = await updateUser(req.params.id, { ...req.body, updatedBy: "system" });
        if (!updated) return sendNotFound(res, "User not found");
        return sendSuccess(res, "User updated successfully", updated);
    } catch (error: any) {
        return sendError(res, "Failed to update user", error.message);
    }
};

export const softDeleteUserController = async (req: Request, res: Response) => {
    try {
        const deleted = await softDeleteUser(req.params.id);
        if (!deleted) return sendNotFound(res, "User not found");
        return sendSuccess(res, "User deleted successfully", deleted);
    } catch (error: any) {
        return sendError(res, "Failed to delete user", error.message);
    }
};

export const restoreUserController = async (req: Request, res: Response) => {
    try {
        const restored = await restoreUser(req.params.id);
        if (!restored) return sendNotFound(res, "User not found");
        return sendSuccess(res, "User restored successfully", restored);
    } catch (error: any) {
        return sendError(res, "Failed to restore user", error.message);
    }
};

export const getDeletedUsersController = async (req: Request, res: Response) => {
    try {
        const users = await getDeletedUsers();
        return sendSuccess(res, "Deleted users fetched", users);
    } catch (error: any) {
        return sendError(res, "Failed to fetch deleted users", error.message);
    }
};
