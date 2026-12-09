'use client';
// Bugünün maçları kutusu (veriyi /api/today'den alır). Takım ve lig sayfalarında kullanılır.
import { useEffect, useState } from 'react';
import MatchBox from '@/app/_components/MatchBox';
import { useLang } from '@/app/_components/Lang';
import type { ScoreItem } from '@/app/_lib/sports';

export default function TodayBox() {
  const { lang } = useLang();
  const [games, setGames] = useState<ScoreItem[]>([]);
  useEffect(() => {
    let on = true;
    fetch(`/api/today?lang=${lang}`).then((r) => r.json()).then((g) => on && setGames(g)).catch(() => {});
    return () => { on = false; };
  }, [lang]);
  return games.length ? <MatchBox games={games} /> : null;
}
