'use client';

import { useEffect } from 'react';

import { useAppDispatch } from '@store/hooks';
import { setSessionCount } from '@store/sessionsSlice';


export function useSessionSocket() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}/ws/sessions`);

    socket.onmessage = (event) => {
      const data = JSON.parse(String(event.data)) as { count?: unknown };
      if (typeof data.count === 'number') {
        dispatch(setSessionCount(data.count));
      }
    };

    return () => {
      socket.close();
    };
  }, [dispatch]);
}
