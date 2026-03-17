import Balance from "../models/balance-model";

// Get or create the single balance document
export const getBalance = async () => {
    let bal = await Balance.findOne();
    if (!bal) bal = await Balance.create({ currentBalance: 0, todayOpening: 0 });
    return bal;
};

// Add to balance (Jama) or subtract (Nave)
export const updateBalance = async (amount: number, type: "jama" | "nave") => {
    const bal = await getBalance();
    const today = new Date().toISOString().split("T")[0];
    // If new day — snapshot opening balance at midnight
    if (bal.lastSnapshotDate !== today) {
        bal.todayOpening = bal.currentBalance;
        bal.lastSnapshotDate = today;
        bal.totalJamaToday = 0;
        bal.totalNaveToday = 0;
    }
    if (type === "jama") {
        bal.currentBalance += amount;
        bal.totalJamaToday += amount;
    } else {
        bal.currentBalance -= amount;
        bal.totalNaveToday += amount;
    }
    bal.updatedAt = new Date();
    return bal.save();
};

export const setManualBalance = async (amount: number) => {
    const bal = await getBalance();
    bal.currentBalance = amount;
    bal.todayOpening = amount;
    bal.updatedAt = new Date();
    return bal.save();
};
