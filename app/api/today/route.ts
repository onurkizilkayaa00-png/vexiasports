// Bugünün maçları (takım ve lig sayfalarındaki kutu bunu tarayıcıdan çeker)
import { todayGames } from '@/app/_lib/today';

export const revalidate = 3600;

export async function GET(req: Request) {
  const lang = new URL(req.url).searchParams.get('lang') === 'tr' ? 'tr' : 'en';
  const games = await todayGames(lang);
  return Response.json(games, { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' } });
}
