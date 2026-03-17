import { Router } from "express";
import {
    getDailySummaryController,
    getTomorrowPredictionController,
    getStockAlertController,
    getFraudAlertController,
    getMarketPricesController,
    getProductAnalysisController,
    getProfitOptimizationController
} from "../controllers/ai-controller";

const aiRouter = Router();

aiRouter.get("/ai/daily-summary",       getDailySummaryController);
aiRouter.get("/ai/tomorrow-prediction", getTomorrowPredictionController);
aiRouter.get("/ai/stock-alert",         getStockAlertController);
aiRouter.get("/ai/fraud-alert",         getFraudAlertController);
aiRouter.get("/ai/market-prices",       getMarketPricesController);
aiRouter.get("/ai/product/:productId",  getProductAnalysisController);
aiRouter.get("/ai/profit-optimization", getProfitOptimizationController);

export default aiRouter;
