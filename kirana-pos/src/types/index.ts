export interface Product {
  _id: string
  name: string
  listNumber: number
  category: string
  barcode: string
  unit: string
  isWeightBased: boolean
  purchasePrice: number
  sellingPrice: number
  mrp: number
  taxPercent: number
  stock: number
  lowStockAlert: number
  imageUrl: string
  status: 'active' | 'deleted'
  createdAt: string
  updatedAt: string
}

export interface Customer {
  _id: string
  name: string
  mobile: string
  altMobile: string
  address: string
  email: string
  pendingBalance: number
  status: 'active' | 'deleted'
  createdAt: string
}

export interface Supplier {
  _id: string
  name: string
  mobile: string
  companyName: string
  gstNumber: string
  pendingAmount: number
  status: 'active' | 'deleted'
  createdAt: string
}

export interface BillItem {
  productId: string
  productName: string
  unit: string
  quantity: number
  weight?: number
  sellingPrice: number
  discountPercent: number
  discountAmount: number
  taxPercent: number
  taxAmount: number
  totalPrice: number
}

export interface Billing {
  _id: string
  billNumber: string
  customerId?: string
  customerName: string
  customerMobile: string
  items: BillItem[]
  subtotal: number
  totalDiscount: number
  totalTax: number
  grandTotal: number
  cashAmount: number
  creditAmount: number
  onlineAmount: number
  paymentType: 'cash' | 'credit' | 'online' | 'mixed'
  paymentStatus: 'paid' | 'partial' | 'credit'
  note: string
  status: 'active' | 'deleted'
  createdAt: string
}

export interface Payment {
  _id: string
  paymentId: string
  date: string
  type: 'jama' | 'nave'
  paymentBy: 'customer' | 'supplier' | 'expense'
  partyId?: string
  partyName: string
  amount: number
  paymentMode: 'cash' | 'online' | 'cheque'
  note: string
  status: 'active' | 'deleted'
}

export interface ReturnItem {
  _id: string
  returnNumber: string
  billNumber: string
  customerName: string
  items: any[]
  totalReturnAmount: number
  refundMethod: 'cash' | 'account_adjustment' | 'product_exchange'
  reason: string
  status: 'active' | 'deleted'
  createdAt: string
}

export interface User {
  _id: string
  name: string
  email: string
  mobile: string
  role: 'super_admin' | 'admin' | 'cashier'
  status: 'active' | 'deleted'
  createdAt: string
}

export interface StickyNote {
  _id: string
  content: string
  color: string
  createdAt: string
}

export interface DashboardKPI {
  todaySales: number
  todayBillCount: number
  todayCreditGiven: number
  salesHistogram: Record<string, number>
  paymentChart: Record<string, { jama: number; nave: number }>
}
