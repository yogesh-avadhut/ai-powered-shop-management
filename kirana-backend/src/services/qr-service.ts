import QRCode from "qrcode";
export interface QRLabelData { productName: string; weight: number; unit: string; price: number; shopName: string; date: string; }
export const generateQRCode = async (data: QRLabelData): Promise<string> => {
    const text = JSON.stringify({ shop: data.shopName, name: data.productName, weight: `${data.weight}${data.unit}`, price: `₹${data.price}`, date: data.date });
    return QRCode.toDataURL(text, { width: 150, margin: 1 });
};
export const calculateWeightPrice = (pricePerKg: number, weightInGrams: number): number => Math.round((pricePerKg / 1000) * weightInGrams * 100) / 100;
