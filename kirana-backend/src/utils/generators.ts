export function generateBillNumber(prefix: string, lastCount: number): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const seq = String(lastCount + 1).padStart(4, "0");
    return `${prefix}-${y}${m}${d}-${seq}`;
}
export function generatePaymentId(): string { return `PAY-${Date.now()}`; }
export function generatePurchaseNumber(lastCount: number): string { return generateBillNumber("PUR", lastCount); }
export function generateReturnNumber(lastCount: number): string { return generateBillNumber("RET", lastCount); }
