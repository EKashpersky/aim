import 'bootstrap/dist/css/bootstrap.min.css';
// import './aim.theme.css';

import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import Script from 'next/script';
import { Suspense } from 'react';

import { routing } from '@i18n/routing';


export function generateStaticParams() {
  return routing.locales.map(locale => ({ locale }));
}


export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className="color-scheme-auto" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" />

        <Script id="bs-theme" strategy="beforeInteractive">
          {`document.documentElement.setAttribute(
            "data-bs-theme",
            matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
          );`}
        </Script>
      </head>

      <body className="bg-body-tertiary">
        <NextIntlClientProvider messages={messages}>
          <Suspense fallback={<div>Loading...</div>}>
            {children}
          </Suspense>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
