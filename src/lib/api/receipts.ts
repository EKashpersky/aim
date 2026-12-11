import mapReceiptSummary from '@lib/mappers/receipt';
import { RawSummaryReceipt, ReceiptDetails } from '@models/receipt';



export default function getReceipts() {
  return fetch('/api/receipts').then(response => {
    return (response.json() as unknown as RawSummaryReceipt[]);
  }).then((rawReceipts) => {
    return rawReceipts.map(mapReceiptSummary);
  });
}

export function deleteReceipt(id: number) {
  return fetch(`/api/receipts/${id}`, { method: 'DELETE' }).then((response) => {
    if (!response.ok) {
      throw new Error('Failed to delete receipt');
    }
  });
}

export function getReceiptDetails(id: number) {
  return fetch(`/api/receipts/${id}`).then((response) => {
    return response.json() as Promise<ReceiptDetails>;
  });
}