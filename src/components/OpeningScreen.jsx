import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import pizza from '../assets/pepperoni.jpg';
import { OPENING_DURATION_MS } from '../lib/opening-rules';

export default function OpeningScreen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // Respect accessibility preferences without delaying the menu.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOpen(true);
    const timer = window.setTimeout(() => setOpen(false), OPENING_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, []);
  if (!open) return null;
  return <div className="opening-screen" role="dialog" aria-modal="true" aria-label="Welcome to Pizza Mont Royal">
    <div className="opening-brand">
      <img className="opening-pizza" src={pizza} alt="Pepperoni pizza" />
      <h1>Pizza<br />Mont Royal</h1>
      <div className="opening-line" aria-hidden="true" />
    </div>
    <Button variant="ghost" className="opening-skip" onClick={() => setOpen(false)} autoFocus>Skip →</Button>
  </div>;
}