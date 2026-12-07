'use client';
// Boy / kilo: ABD'den girenlere ft-in / lbs, diğer herkese cm / kg.
import { useEffect, useState } from 'react';

const isUS = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return navigator.language === 'en-US' && /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage|Boise|Indiana|Kentucky|Juneau|Adak|Menominee|Nome|Sitka|Yakutat|North_Dakota)|^Pacific\/Honolulu/.test(tz);
  } catch {
    return false;
  }
};

export default function Units({ inches, lbs, kind }: { inches?: number; lbs?: number; kind: 'h' | 'w' }) {
  const [us, setUs] = useState(false);
  useEffect(() => setUs(isUS()), []);
  if (kind === 'h' && inches) return <>{us ? `${Math.floor(inches / 12)}′ ${Math.round(inches % 12)}″` : `${(inches * 2.54 / 100).toFixed(2).replace('.', ',')} m`}</>;
  if (kind === 'w' && lbs) return <>{us ? `${Math.round(lbs)} lbs` : `${Math.round(lbs * 0.4536)} kg`}</>;
  return null;
}
