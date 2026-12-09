'use client';

import { Provider } from 'react-redux';

import { useSessionSocket } from '../../../hooks/useSessionSocket';
import { store } from '@store/store';


function SessionBridge() {
  useSessionSocket();
  return null;
}

export default function DashboardProviders({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SessionBridge />
      {children}
    </Provider>
  );
}
