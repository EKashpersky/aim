import type { Price, Product, ProductInput } from './product';



interface ReceiptBase {
  userId: number;
  title: string;
  businessId: number;
}

export interface Receipt extends ReceiptBase {
  id: number;
  createdAt: string; /// string timestamp
}




export interface RawSummaryReceipt extends Receipt {
  productsAmount: number;
  totals: Price[];
}

export interface SummaryReceipt extends Receipt {
  productsAmount: number;
  totals: Price[];
}

export interface ReceiptDetails extends SummaryReceipt {
  products: Product[];
}



/// DB shape
export interface ReceiptDBInput extends ReceiptBase {
  products: ProductInput[];
}