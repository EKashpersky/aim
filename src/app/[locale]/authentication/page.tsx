import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { Link } from '@i18n/navigation';

import AuthenticationForm from './form';



export default async function AuthenticationPage() {
  const t = await getTranslations('authenticationPage');
  const tc = await getTranslations('common');

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-4 col-xl-3">
          <Link href="/">{t('home')}</Link>

          <Suspense fallback={<div>{tc('loading')}</div>}>
            <AuthenticationForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}