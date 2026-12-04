'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';
import { Person } from 'react-bootstrap-icons';

import { Link } from '@i18n/navigation';



interface LandingProps {
  isAuthenticated: boolean;
}

export default function LandingNav({ isAuthenticated }: LandingProps) {
  const [open, setOpen] = useState(false);
  const tl = useTranslations('landing');

  return (
    <nav className="navbar navbar-expand-md">
      <Link href="#" className="navbar-brand">
        <Image src="/favicon.svg" alt="AIM" width={48} height={48} />
      </Link>

      <button
        type="button"
        className="navbar-toggler"
        aria-controls="navbarSupportedContent"
        aria-expanded={open}
        aria-label="Toggle navigation"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="navbar-toggler-icon" />
      </button>

      <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="navbarSupportedContent">
        <div className="navbar-nav me-auto mb-2 mb-lg-0">
          <div className="nav-item">
            <Link className="nav-link" href="#about" onClick={() => setOpen(false)}>{tl('about.title')}</Link>
          </div>
          <div className="nav-item">
            <Link className="nav-link" href="#features" onClick={() => setOpen(false)}>{tl('features.title')}</Link>
          </div>
          <div className="nav-item">
            <Link className="nav-link" href="#contacts" onClick={() => setOpen(false)}>{tl('contacts.title')}</Link>
          </div>
        </div>

        {
          isAuthenticated ? (
            <Link className="nav-item" href="/receipts">
              <button className="btn btn-primary icon-link">
                <Person></Person>
                <span>{tl('hero.actions.myInventory')}</span>
              </button>
            </Link>
          ) : (
            <Link className="nav-item" href="/receipts">
              <button className="btn btn-primary">{tl('hero.actions.login')}</button>
            </Link>
          )
        }
      </div>
    </nav>
  );
}
