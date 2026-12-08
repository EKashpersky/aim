'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import login from '@lib/authentication';



export default function AuthenticationForm() {
  const t = useTranslations('authenticationForm');
  const searchParams = useSearchParams();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
    const email    = formData.get('email')?.toString() || '';
    const password = formData.get('password') as string;

    const callbackUrl = searchParams.get('callbackUrl');

    (await login(email, password, callbackUrl || '/receipts'));
  };

  return (
    <form className="card p-4 shadow-sm" onSubmit={handleSubmit}>
      <h4 className="card-title text-center mb-4">{t('title')}</h4>

      {/* Email */}
      <div className="mb-3">
        <label
          className="form-label mb-1"
          htmlFor="email"
        >
          {t('email')}
        </label>
        <input
          name="email"
          autoComplete="email"
          className="form-control"
          id="email"
          placeholder={t('emailPlaceholder')}
          type="email"
          required
        />
      </div>

      {/* Password */}
      <div className="mb-4">
        <label
          className="form-label mb-1"
          htmlFor="password"
        >
          {t('password')}
        </label>
        <input
          name="password"
          autoComplete="current-password"
          className="form-control"
          id="password"
          placeholder={t('passwordPlaceholder')}
          type="password"
          required
        />
      </div>

      <button className="btn btn-primary w-100" type="submit">
        {t('submit')}
      </button>
    </form>
  );
}