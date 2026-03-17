import express from "express";
import {
    createUserController, getAllUsersController, getUserByIdController,
    updateUserController, softDeleteUserController,
    restoreUserController, getDeletedUsersController
} from "../controllers/user-controller";

// import { loginController } from "../controllers/user-controller";  // uncomment for auth

const userRouter = express.Router();

// userRouter.post("/auth/login", loginController);  // uncomment for auth

userRouter.post("/users", createUserController);
userRouter.get("/users", getAllUsersController);
userRouter.get("/users/deleted", getDeletedUsersController);
userRouter.get("/users/:id", getUserByIdController);
userRouter.patch("/users/:id", updateUserController);
userRouter.delete("/users/:id", softDeleteUserController);
userRouter.patch("/users/:id/restore", restoreUserController);

export default userRouter;
