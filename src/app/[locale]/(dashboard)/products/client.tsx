'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Trash } from 'react-bootstrap-icons';

import ProductPhotos, { ProductPhotoThumb } from '@components/product-photos';
import getProducts, { deleteProduct } from '@lib/api/products';
import { ProductListItem, ProductListPrice } from '@models/product';


function addDays(value: string, days: number) {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

function priceByCode(prices: ProductListPrice[], code: string) {
  return prices.find((price) => price.a3c === code);
}

function Warranty({ product }: { product: ProductListItem }) {
  const t = useTranslations('dashboard');
  const formatter = useFormatter();
  const start = product.warrantyStartDate ? new Date(product.warrantyStartDate) : null;

  if (!start || Number.isNaN(start.getTime())) {
    const years = Math.floor(product.warrantyDuration / 365);
    return <span>{t('years', { count: years })}</span>;
  }

  return (
    <>
      <small className="text-muted d-block">
        {t('warrantyFrom', { date: formatter.dateTime(start, 'receipt') })}
      </small>
      <small>
        {t('warrantyTo', { date: formatter.dateTime(addDays(start.toISOString(), product.warrantyDuration), 'receipt') })}
      </small>
    </>
  );
}

export default function ProductsPageClient() {
  const t = useTranslations('dashboard');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get('type') ?? '';

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState<ProductListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getProducts().then((products) => {
      setProducts(products);
      setLoaded(true);
    });
  }, []);

  const setTypeFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('type', value);
    } else {
      params.delete('type');
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  const typeMessages = {
    accessories: t('types.accessories'),
    appliances: t('types.appliances'),
    electronics: t('types.electronics'),
  };

  const typeLabel = (name: string) => (
    name in typeMessages ? typeMessages[name as keyof typeof typeMessages] : name
  );

  const types = [...new Set(products.map((product) => product.productTypeName))];
  const visible = typeFilter
    ? products.filter((product) => product.productTypeName === typeFilter)
    : products;

  const confirmDelete = () => {
    if (!pending) return;
    setDeleting(true);
    deleteProduct(pending.id)
      .then(() => {
        setProducts((current) => current.filter((product) => product.id !== pending.id));
        setPending(null);
      })
      .finally(() => setDeleting(false));
  };

  return (
    <main className="container-fluid p-4">
      <div className="row align-items-center mb-4">
        <div className="col-8">
          <h1 className="h3 mb-0">{t('products')}</h1>
        </div>
        <div className="col-4 d-flex gap-2 align-items-center justify-content-end">
          <label className="text-muted small mb-0" htmlFor="product-type">{t('type')}:</label>
          <select
            id="product-type"
            className="form-select form-select-sm w-auto"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="">{t('allTypes')}</option>
            {types.map((type) => (
              <option key={type} value={type}>{typeLabel(type)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="row fw-semibold text-muted small border-bottom pb-2 mb-2">
        <div className="col-1" />
        <div className="col-2">{t('name')}</div>
        <div className="col-2">{t('type')}</div>
        <div className="col-2">{t('warranty')}</div>
        <div className="col-2">{t('price')}</div>
        <div className="col-2">{t('receipt')}</div>
        <div className="col-1" />
      </div>

      {loaded && visible.length === 0 ? (
        <div className="row">
          <div className="col-12 text-muted">{t('empty')}</div>
        </div>
      ) : visible.map((product) => {
        const usd = priceByCode(product.prices, 'USD');
        const uah = priceByCode(product.prices, 'UAH');

        return (
          <ProductPhotos
            key={product.id}
            photos={product.photos}
            title={product.title}
            description={product.description}
          >
            {(openPhotos) => (
          <div className="row align-items-center border-bottom py-2" onClick={openPhotos} role="button">
            <div className="col-1">
              <ProductPhotoThumb photos={product.photos} title={product.title} />
            </div>
            <div className="col-2">{product.title}</div>
            <div className="col-2">
              <span className="badge bg-secondary">{typeLabel(product.productTypeName)}</span>
            </div>
            <div className="col-2">
              <Warranty product={product} />
            </div>

            <div className="col-2">
              <div className="fs-5 fw-light text-secondary-emphasis">
                {uah ? `${uah.value} ${uah.a3c}` : '—'}
              </div>
              <div className="small fw-bold text-secondary">
                {usd ? `${usd.value} ${usd.a3c}` : '—'}
              </div>
            </div>

            <div className="col-2">
              <small>№{product.receiptId} — {typeLabel(product.productTypeName)}</small>
            </div>

            <div className="col-1 d-flex justify-content-end">
              <button
                type="button"
                className="btn icon-link btn-outline-danger rounded-circle p-2"
                onClick={(event) => {
                  event.stopPropagation();
                  setPending(product);
                }}
              >
                <Trash />
              </button>
            </div>
          </div>
            )}
          </ProductPhotos>
        );
      })}

      {pending ? (
        <>
          <div className="modal fade show d-block" tabIndex={-1} role="dialog">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">{t('deleteProduct')}</h5>
                  <button type="button" className="btn-close" onClick={() => setPending(null)} disabled={deleting} />
                </div>
                <div className="modal-body">
                  {t('deleteConfirm', { title: pending.title })}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setPending(null)} disabled={deleting}>
                    {t('cancel')}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                    {t('delete')}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={() => { if (!deleting) setPending(null); }} />
        </>
      ) : null}
    </main>
  );
}
