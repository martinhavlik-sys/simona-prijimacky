import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * Aktualizácia aplikácie: nový Service Worker sa nainštaluje na pozadí a
 * aplikácia ponúkne „Aktualizovať“. Lokálne dáta (IndexedDB) sa pri tom nemažú.
 */
export function UpdateBanner() {
  const [dismissedOffline, setDismissedOffline] = useState(false);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      // kontrola novej verzie každú hodinu, keď je aplikácia otvorená
      if (reg) setInterval(() => void reg.update().catch(() => undefined), 60 * 60 * 1000);
    },
  });

  if (needRefresh) {
    return (
      <div className="banner" role="status">
        <div className="grow">Je dostupná nová verzia SIMONY. Tvoje výsledky zostanú zachované.</div>
        <button className="btn white small" onClick={() => void updateServiceWorker(true)}>Aktualizovať</button>
        <button className="btn ghost small" style={{ color: '#fff' }} onClick={() => setNeedRefresh(false)}>Neskôr</button>
      </div>
    );
  }
  if (offlineReady && !dismissedOffline) {
    return (
      <div className="banner" role="status">
        <div className="grow">Aplikácia je pripravená fungovať aj bez internetu.</div>
        <button className="btn white small" onClick={() => setDismissedOffline(true)}>OK</button>
      </div>
    );
  }
  return null;
}

export function OfflinePill() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (online) return null;
  return <div className="offline-pill" role="status">Offline – všetko funguje, výsledky sa ukladajú</div>;
}
