import { useEffect, useState } from 'react';

export function navigate(to: string) {
  if (location.pathname + location.search === to) return;
  history.pushState(null, '', to);
  dispatchEvent(new Event('pilote-nav'));
  scrollTo({ top: 0 });
}

export function usePath() {
  const [p, setP] = useState(location.pathname);
  useEffect(() => {
    const on = () => setP(location.pathname);
    addEventListener('popstate', on);
    addEventListener('pilote-nav', on);
    return () => { removeEventListener('popstate', on); removeEventListener('pilote-nav', on); };
  }, []);
  return p;
}
