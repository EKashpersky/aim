import { RawSummaryReceipt, SummaryReceipt } from '@models/receipt';

export default function mapReceiptSummary(receipt: RawSummaryReceipt): SummaryReceipt {
  return {
    ...receipt,
    createdAt: new Date(receipt.createdAt).toISOString()
  };
}