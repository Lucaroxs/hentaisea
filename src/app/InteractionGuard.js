'use client';

import { useEffect } from 'react';

export default function InteractionGuard() {
  useEffect(() => {
    const prevent = (event) => event.preventDefault();

    document.addEventListener('contextmenu', prevent);
    document.addEventListener('selectstart', prevent);
    document.addEventListener('dragstart', prevent);

    return () => {
      document.removeEventListener('contextmenu', prevent);
      document.removeEventListener('selectstart', prevent);
      document.removeEventListener('dragstart', prevent);
    };
  }, []);

  return null;
}
