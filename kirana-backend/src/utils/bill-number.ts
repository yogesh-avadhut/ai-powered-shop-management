// Auto-generate bill number with date prefix: BILL-YYYYMMDD-XXXX
export function generateBillNumber(lastCount: number): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const seq = String(lastCount + 1).padStart(4, "0");
    return `BILL-${year}${month}${day}-${seq}`;
}

export function generatePaymentId(): string {
    const now = new Date();
    const ts = now.getTime();
    return `PAY-${ts}`;
}
