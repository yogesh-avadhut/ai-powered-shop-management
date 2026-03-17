import DailyReport from "../models/daily-report-model";
export const createOrUpdateDailyReport = (date: Date, data: any) => {
    const d = new Date(date); d.setHours(0,0,0,0);
    return DailyReport.findOneAndUpdate({ date: d }, { ...data, date: d }, { upsert: true, new: true });
};
export const getDailyReport = (date: Date) => { const d = new Date(date); d.setHours(0,0,0,0); return DailyReport.findOne({ date: d }); };
export const getReportsByRange = (from: Date, to: Date) => DailyReport.find({ date: { $gte: from, $lte: to } }).sort({ date: 1 });
export const getLast30DaysReports = () => { const from = new Date(); from.setDate(from.getDate()-29); from.setHours(0,0,0,0); return DailyReport.find({ date: { $gte: from } }).sort({ date: 1 }); };
