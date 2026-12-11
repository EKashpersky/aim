'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { PlusLg, Trash, XLg } from 'react-bootstrap-icons';

import ProductPhotos, { ProductPhotoThumb } from '@components/product-photos';
import { deleteProduct } from '@lib/api/products';
import { Product } from '@models/product';
import { ReceiptDetails } from '@models/receipt';


interface ReceiptDetailsPanelProps {
  details: ReceiptDetails | null;
  loading: boolean;
  onClose: () => void;
  onProductDeleted: (productId: number) => void;
}

function addDays(value: string, days: number) {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

function Warranty({ product }: { product: Product }) {
  const t = useTranslations('dashboard');
  const formatter = useFormatter();
  const start = product.warrantyStartDate ? new Date(product.warrantyStartDate) : null;

  if (!start || Number.isNaN(start.getTime())) {
    const years = Math.floor(product.warrantyDuration / 365);
    return <span className="small text-secondary">{t('years', { count: years })}</span>;
  }

  const end = addDays(start.toISOString(), product.warrantyDuration);

  return (
    <span className="small text-secondary">
      <span className="d-block">{t('warrantyFrom', { date: formatter.dateTime(start, 'receipt') })}</span>
      <span>{t('warrantyTo', { date: formatter.dateTime(end, 'receipt') })}</span>
    </span>
  );
}

export default function ReceiptDetailsPanel({ details, loading, onClose, onProductDeleted }: ReceiptDetailsPanelProps) {
  const t = useTranslations('dashboard');
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const pending = details?.products.find((product) => product.id === pendingId) ?? null;

  const confirmDelete = () => {
    if (!pending) return;
    setDeleting(true);
    deleteProduct(pending.id)
      .then(() => {
        onProductDeleted(pending.id);
        setPendingId(null);
      })
      .finally(() => setDeleting(false));
  };

  return (
    <div className="col-12 col-lg-8">
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
            <h2 className="h5 mb-0">{details?.title ?? '…'}</h2>
            <button type="button" className="btn icon-link btn-outline-secondary rounded-circle p-2" onClick={onClose}>
              <XLg />
            </button>
          </div>

          <button type="button" className="btn btn-link icon-link px-0 mb-3" disabled>
            <PlusLg />
            <span>{t('addProduct')}</span>
          </button>

          {loading || !details ? (
            <div className="text-secondary">{t('productsLabel')}</div>
          ) : details.products.map((product) => {
            return (
              <ProductPhotos
                key={product.id}
                photos={product.photos}
                title={product.title}
                description={product.description}
              >
                {(openPhotos) => (
              <div className="d-flex align-items-center gap-3 border-bottom py-2" onClick={openPhotos} role="button">
                <ProductPhotoThumb photos={product.photos} title={product.title} />
                <div className="me-auto">
                  <div>{product.title}</div>
                  <small className="text-secondary">{t('serial')} {product.serialNumber}</small>
                </div>
                <Warranty product={product} />
                <button
                  type="button"
                  className="btn icon-link btn-outline-danger rounded-circle p-2"
                  onClick={(event) => {
                    event.stopPropagation();
                    setPendingId(product.id);
                  }}
                >
                  <Trash />
                </button>
              </div>
                )}
              </ProductPhotos>
            );
          })}
        </div>
      </div>

      {pending ? (
        <>
          <div className="modal fade show d-block" tabIndex={-1} role="dialog">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{t('deleteProduct')}</h5>
                  <button type="button" className="btn-close" onClick={() => setPendingId(null)} disabled={deleting} />
                </div>
                <div className="modal-body">
                  {t('deleteConfirm', { title: pending.title })}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setPendingId(null)} disabled={deleting}>
                    {t('cancel')}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                    {t('delete')}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={() => { if (!deleting) setPendingId(null); }} />
        </>
      ) : null}
    </div>
  );
}
