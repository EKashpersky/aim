'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { usePathname, useRouter } from '@i18n/navigation';


type Currency = {
  id: number;
  a3c: string;
  sign: string;
};

type Settings = {
  defaultCurrency: number;
  locale: string;
  currencies: Currency[];
};

export default function SettingsClient() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const [currencyId, setCurrencyId] = useState('');
  const [language, setLanguage] = useState(locale);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedState, setSeedState] = useState<'idle' | 'done' | 'failed'>('idle');

  useEffect(() => {
    fetch('/api/settings')
      .then((response) => response.json() as Promise<Settings>)
      .then((settings) => {
        setCurrencyId(String(settings.defaultCurrency));
        setLanguage(settings.locale);
        setCurrencies(settings.currencies);
      });
  }, []);

  const save = () => {
    setSaving(true);
    setSaved(false);
    fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currencyId: Number(currencyId), locale: language }),
    })
      .then((response) => {
        if (!response.ok) throw new Error('save failed');
        setSaved(true);
        if (language !== locale) {
          router.replace(pathname, { locale: language });
        }
      })
      .finally(() => setSaving(false));
  };

  const seed = () => {
    setSeeding(true);
    setSeedState('idle');
    fetch('/api/seed', { method: 'POST' })
      .then((response) => {
        setSeedState(response.ok ? 'done' : 'failed');
      })
      .catch(() => setSeedState('failed'))
      .finally(() => setSeeding(false));
  };

  return (
    <main className="container-fluid p-4">
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h3 mb-0">{t('settings')}</h1>
        </div>
      </div>

      {/* <div className="row mb-3 align-items-center">
        <label className="col-12 col-md-3" htmlFor="currency">{t('preferredCurrency')}</label>
        <div className="col-12 col-md-4">
          <select
            id="currency"
            className="form-select"
            value={currencyId}
            onChange={(event) => setCurrencyId(event.target.value)}
          >
            {currencies.map((currency) => (
              <option key={currency.id} value={currency.id}>
                {currency.a3c} {currency.sign}
              </option>
            ))}
          </select>
        </div>
      </div> */}

      <div className="row mb-3 align-items-center">
        <label className="col-12 col-md-3" htmlFor="language">{t('language')}</label>
        <div className="col-12 col-md-4">
          <select
            id="language"
            className="form-select"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option value="uk">{t('languageUk')}</option>
            <option value="en">{t('languageEn')}</option>
          </select>
        </div>
      </div>

      <div className="row">
        <div className="col-12 col-md-7 d-flex gap-3 align-items-center">
          <button type="button" className="btn btn-primary" onClick={save} disabled={saving || !currencyId}>
            {t('save')}
          </button>
          {saved ? <span className="text-muted">{t('saved')}</span> : null}
        </div>
      </div>

      <div className="row mt-4">
        <div className="col-12 col-md-7 d-flex gap-3 align-items-center">
          <button type="button" className="btn btn-outline-secondary" onClick={seed} disabled={seeding}>
            {t('seed')}
          </button>
          {seedState === 'done' ? <span className="text-muted">{t('seedDone')}</span> : null}
          {seedState === 'failed' ? <span className="text-danger">{t('seedFailed')}</span> : null}
        </div>
      </div>
    </main>
  );
}
