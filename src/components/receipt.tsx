'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { ChevronRight, JournalText, Trash } from 'react-bootstrap-icons';

import { SummaryReceipt } from '@models/receipt';



interface ReceiptProps extends SummaryReceipt {
  onClick: () => void;
  onDelete: () => void;
  compact?: boolean;
  active?: boolean;
}



function DeleteButton({ onDelete }: { onDelete: () => void }) {
  return (
    <button
      type="button"
      className="btn icon-link btn-outline-danger rounded-circle p-2"
      onClick={(event) => {
        event.stopPropagation();
        onDelete();
      }}
    >
      <Trash />
    </button>
  );
}

export default function Receipt({ title, productsAmount, createdAt, totals, onClick, onDelete, compact, active }: ReceiptProps) {
  const t = useTranslations('dashboard');
  const formatter = useFormatter();

  const totalUahFormatted = parseFloat(
    totals.find((total) => total.a3c === 'UAH')!.value
  );
  const totalUsdFormatted = parseFloat(
    totals.find((total) => total.a3c === 'USD')!.value
  );



  if (compact) {
    return (
      <div className="col-12" onClick={() => onClick()}>
        <div className={`card shadow-sm ${active ? 'border-secondary' : ''}`}>
          <div className="card-body d-flex align-items-center gap-3 py-3">
            <JournalText className="text-secondary" />
            <div className="lh-sm">
              <div className="fw-semibold">{productsAmount}</div>
              <small className="text-secondary">{t('productsLabel')}</small>
            </div>
            <div className="ms-auto text-end lh-sm">
              <div className="fs-5 fw-light text-secondary-emphasis">{formatter.number(totalUahFormatted, 'UAH')}</div>
              <div className="small fw-bold text-secondary">{formatter.number(totalUsdFormatted, 'USD')}</div>
              <div className="text-secondary small">
                {formatter.dateTime(new Date(createdAt), 'receipt')}
              </div>
            </div>
            <DeleteButton onDelete={onDelete} />
            {active ? <ChevronRight /> : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="col-12" onClick={() => onClick()}>
      <div className="card order-card shadow-sm">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div className="col-5">
            <span className="fs-4 fw-lighter">{title}</span>
          </div>

          <div className="col-1 lh-sm">
            <span className="fw-lighter fs-5">{productsAmount}</span>
            <br/>
            <span className="fw-normal fs-6 text-secondary-emphasis">{t('productsLabel')}</span>
          </div>

          <div className="col-2 ">
            <span className="fw-light fs-6 text-secondary-emphasis">
              { formatter.dateTime(new Date(createdAt), 'receipt') }
            </span>
          </div>

          <div className="col-2 lh-sm">
            <div className="fs-5 fw-light text-secondary-emphasis">{formatter.number(totalUahFormatted, 'UAH')}</div>
            <div className="small fw-bold text-secondary">{formatter.number(totalUsdFormatted, 'USD')}</div>
          </div>

          <div className="col-1 d-flex flex-row justify-content-end">
            <DeleteButton onDelete={onDelete} />
          </div>
        </div>
      </div>
    </div>
  );
}