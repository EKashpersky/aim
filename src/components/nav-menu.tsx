'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { PersonCircle } from 'react-bootstrap-icons';

import { useAppSelector } from '@store/hooks';
import { logout } from '@lib/authentication';



export default function NavMenu() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const formatter = useFormatter();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const sessionCount = useAppSelector((state) => state.sessions.count);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setDate(formatter.dateTime(now, 'receipt'));
      setTime(formatter.dateTime(now, { hour: '2-digit', minute: '2-digit' }));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [formatter]);

  return (
    <nav className="navbar navbar-expand-lg navbar-light">
      <div className="container-fluid px-4">
        <a className="navbar-brand fw-semibold" href="#">{t('brand')}</a>

        <div className="ms-auto d-flex align-items-center gap-3">
          <span className="text-muted small" id="datetime">
            {`${date} ${time}`}
          </span>
          <span className="badge bg-secondary">{t('sessions', { count: sessionCount })}</span>
          <div className="dropdown">
            <button className="btn btn-outline-secondary btn-icon btn-sm dropdown-toggle" type="button" data-bs-toggle="dropdown">
              <PersonCircle />
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => logout(`/${locale}`)}
                >
                  {t('logout')}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}