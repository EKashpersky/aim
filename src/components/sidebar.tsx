'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Box,
  BoxSeam,
  Gear,
  Globe,
  List
} from 'react-bootstrap-icons';



interface MenuItem {
  i18n: string;
  link: string;
  icon: React.ReactNode;
}


export default function Sidebar() {
  const t = useTranslations('dashboard');
  const pathname = usePathname().split('/')[2];

  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);

  const menuItems: MenuItem[] = [
    {
      i18n: t('receipts'),
      link: 'receipts',
      icon: <BoxSeam />
    },
    {
      i18n: t('products'),
      link: 'products',
      icon: <Box />
    },
    {
      i18n: t('settings'),
      link: 'settings',
      icon: <Gear />
    },
  ];

  useEffect(() => {
    const activeItem = menuItems.find((item) => pathname.startsWith(item.link));
    if (activeItem) {
      setActiveItem(activeItem);
    }
  });

  return (
    <div className="d-flex flex-column vh-100">
      <button
        className="btn btn-outline-secondary d-lg-none m-3"
        type="button"
        data-bs-toggle="offcanvas"
        data-bs-target="#sidebar"
      >
        <List />
      </button>

      <div className="offcanvas-lg offcanvas-start d-flex flex-column h-100" tabIndex={-1} id="sidebar">
        <div className="offcanvas-header">
          <h5 className="offcanvas-title">{t('menu')}</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" data-bs-target="#sidebar" aria-label="Close"></button>
        </div>

        <div className="offcanvas-body p-0 d-flex flex-column h-100">
          <div className="d-flex flex-column flex-shrink-0 p-3 col-12 h-100">

            <ul className="nav nav-pills d-flex flex-column">
              {menuItems.map((item) => (
                <li key={item.link}>
                  <Link href={item.link} className={`nav-link icon-link link w-100 ${activeItem === item ? 'active' : ''}`}>
                    {item.icon}
                    <span>{item.i18n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}