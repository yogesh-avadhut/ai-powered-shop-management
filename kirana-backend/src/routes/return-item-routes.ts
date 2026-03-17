import express from "express";
import {
    createReturnItemController,
    getAllReturnItemsController,
    getReturnItemByIdController,
    updateReturnItemController,
    softDeleteReturnItemController,
    restoreReturnItemController,
    getLast7DaysReturnsController
} from "../controllers/return-item-controller";

const returnItemRouter = express.Router();

returnItemRouter.post("/return-items", createReturnItemController);
returnItemRouter.get("/return-items", getAllReturnItemsController);
returnItemRouter.get("/return-items/last7days", getLast7DaysReturnsController);
returnItemRouter.get("/return-items/:id", getReturnItemByIdController);
returnItemRouter.patch("/return-items/:id", updateReturnItemController);
returnItemRouter.delete("/return-items/:id", softDeleteReturnItemController);
returnItemRouter.patch("/return-items/:id/restore", restoreReturnItemController);

export default returnItemRouter;