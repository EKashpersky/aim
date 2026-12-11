import { getTranslations } from 'next-intl/server';
import { PlusLg } from 'react-bootstrap-icons';

import ReceiptList from './client';



export default async function HomeAdminPage() {
  const t = await getTranslations('dashboard');

  return (
    <main className="flex-grow-1 p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">{t('receipts')}</h1>
        <button className="btn btn-primary icon-link" disabled>
          <PlusLg />
          <span>{t('newReceipt')}</span>
        </button>
      </div>

      <div className="row g-3">
        <ReceiptList />
      </div>
    </main>
  )
}
