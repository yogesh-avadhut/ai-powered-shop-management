import { Router } from "express";
import { getDashboardKPIController, generateDailyReportController, getDailyReportController, getReportsByRangeController } from "../controllers/report-controller";
const r = Router();
r.get("/reports/dashboard-kpi", getDashboardKPIController);
r.post("/reports/generate-daily", generateDailyReportController);
r.get("/reports/daily", getDailyReportController);
r.get("/reports/range", getReportsByRangeController);
export default r;
