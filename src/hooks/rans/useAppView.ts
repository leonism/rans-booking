import { useEffect, useState } from 'react';
import { isBunaRoute } from '@/src/utils/bookingTransforms';

/**
 * Public/admin view routing plus the guidelines and location sheets.
 */
export function useAppView() {
  const [activeView, setActiveView] = useState<'public' | 'admin'>(() =>
    isBunaRoute() ? 'admin' : 'public'
  );
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState<boolean>(false);
  const [isLocationOpen, setIsLocationOpen] = useState<boolean>(false);

  // Sync route with browser history
  useEffect(() => {
    const handlePopState = () => setActiveView(isBunaRoute() ? 'admin' : 'public');
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (view: 'public' | 'admin') => {
    setActiveView(view);
    if (typeof window === 'undefined') return;
    if (view === 'admin') {
      if (!isBunaRoute()) window.history.pushState({}, '', '/buna/');
    } else if (isBunaRoute()) {
      window.history.pushState({}, '', '/');
    }
  };

  return {
    activeView,
    handleNavigate,
    isGuidelinesOpen,
    setIsGuidelinesOpen,
    isLocationOpen,
    setIsLocationOpen
  };
}
