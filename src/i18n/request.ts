import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locale as rootLocale } from 'next/root-params';

import { routing } from './routing';



export async function getCookieLocale(fallbackLocale: string) {
  return fallbackLocale;
}

export default getRequestConfig(async () => {
  const locale = await rootLocale();

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    formats: {
      dateTime: {
        receipt: {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        },
      },
      number: {
        USD: { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: 2 },
        UAH: { style: 'currency', currency: 'UAH', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: 2 },
      }
    }
  };
});
