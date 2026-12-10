import 'bootstrap/dist/css/bootstrap.min.css';
// import './aim.theme.css';

import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import ThemeSync from '@components/theme-sync';
import { routing } from '@i18n/routing';


export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }));
}


export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const messages = await getMessages();
  const t = await getTranslations('common');

  return (
    <html lang={locale} className="color-scheme-auto" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" />
      </head>

      <body className="bg-secondary-subtle">
        <ThemeSync />
        <NextIntlClientProvider messages={messages}>
          <Suspense fallback={<div>{t('loading')}</div>}>
            {children}
          </Suspense>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
