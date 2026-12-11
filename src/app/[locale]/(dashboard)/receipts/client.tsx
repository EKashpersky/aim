'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import Receipt from '@components/receipt';
import ReceiptDetailsPanel from '@components/receipt-details';
import getReceipts, { deleteReceipt, getReceiptDetails } from '@lib/api/receipts';
import { Price } from '@models/product';
import { ReceiptDetails, SummaryReceipt } from '@models/receipt';


function subtractPrices(totals: Price[], prices: Price[]) {
  return totals.map((total) => {
    const price = prices.find((item) => item.currencyId === total.currencyId);
    if (!price) return total;
    return {
      ...total,
      value: Math.max(0, Number(total.value) - Number(price.value)).toFixed(2),
    };
  });
}


export default function ReceiptList() {
  const t = useTranslations('dashboard');
  const [receipts, setReceipts] = useState<SummaryReceipt[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [details, setDetails] = useState<ReceiptDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SummaryReceipt | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getReceipts().then((receipts) => {
      setReceipts(receipts);
    });
  }, []);

  const handleOnClick = (receipt: SummaryReceipt) => {
    if (selectedId === receipt.id) {
      setSelectedId(null);
      setDetails(null);
      return;
    }

    setSelectedId(receipt.id);
    setDetails(null);
    setLoading(true);
    getReceiptDetails(receipt.id).then((receiptDetails) => {
      setDetails(receiptDetails);
      setLoading(false);
    });
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    setDeleting(true);
    deleteReceipt(pendingDelete.id)
      .then(() => {
        setReceipts((current) => current.filter((receipt) => receipt.id !== pendingDelete.id));
        if (selectedId === pendingDelete.id) {
          setSelectedId(null);
          setDetails(null);
        }
        setPendingDelete(null);
      })
      .finally(() => setDeleting(false));
  };

  const open = selectedId !== null;

  return (
    <>
      <div className={open ? 'col-12 col-lg-4' : 'col-12'}>
        <div className="row g-3">
          {receipts.map((receipt) => (
            <Receipt
              key={receipt.id}
              {...receipt}
              compact={open}
              active={receipt.id === selectedId}
              onClick={handleOnClick.bind(null, receipt)}
              onDelete={() => setPendingDelete(receipt)}
            />
          ))}
        </div>
      </div>
      {open ? (
        <ReceiptDetailsPanel
          details={details}
          loading={loading}
          onClose={() => {
            setSelectedId(null);
            setDetails(null);
          }}
          onProductDeleted={(productId) => {
            const removed = details?.products.find((product) => product.id === productId);
            const prices = removed?.prices ?? [];
            setDetails((current) => current && ({
              ...current,
              products: current.products.filter((product) => product.id !== productId),
              productsAmount: current.productsAmount - 1,
              totals: subtractPrices(current.totals, prices),
            }));
            setReceipts((current) => current.map((receipt) => (
              receipt.id === selectedId
                ? {
                  ...receipt,
                  productsAmount: receipt.productsAmount - 1,
                  totals: subtractPrices(receipt.totals, prices),
                }
                : receipt
            )));
          }}
        />
      ) : null}

      {pendingDelete ? (
        <>
          <div className="modal fade show d-block" tabIndex={-1} role="dialog">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{t('deleteReceipt')}</h5>
                  <button type="button" className="btn-close" onClick={() => setPendingDelete(null)} disabled={deleting} />
                </div>
                <div className="modal-body">
                  {t('deleteConfirm', { title: pendingDelete.title })}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setPendingDelete(null)} disabled={deleting}>
                    {t('cancel')}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                    {t('delete')}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={() => { if (!deleting) setPendingDelete(null); }} />
        </>
      ) : null}
    </>
  );
}
