import { CurrencyInput } from './currency';



export interface Price extends CurrencyInput {
  currencyId: number;
  value: string;
}

export interface ProductInput {
  title: string;

  serialNumber: string;
  description: string;
  isNew: boolean;
  productTypeId: number;
  warrantyDuration: number;
  warrantyStartDate?: Date | null;
  prices: Price[];
  photos: string[];
}

export interface Product extends ProductInput {
  id: number;
}

export interface ProductListPrice {
  a3c: string;
  sign: string;
  value: string;
}

export interface ProductListItem {
  id: number;
  title: string;
  description: string;
  productTypeName: string;
  receiptId: number;
  warrantyDuration: number;
  warrantyStartDate: string | null;
  prices: ProductListPrice[];
  photos: string[];
}