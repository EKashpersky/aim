'use client';

import { useLayoutEffect } from 'react';


export default function ThemeSync() {
  useLayoutEffect(() => {
    document.documentElement.setAttribute(
      'data-bs-theme',
      matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
    );
  }, []);

  return null;
}
