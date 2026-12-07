// Ana sayfa: tasarım HomeClient.tsx'te. Sunucu; ziyaretçinin ülkesine göre manşet haberlerini (15) ve
// canlı puan durumlarını hazırlar (ülkenin ligi önce), canlı Shorts'u (50) ekler.
import { headers } from 'next/headers';
import HomeClient from './HomeClient';
import { pageShorts } from '@/app/_lib/sports';
import { homeNews, homeTables } from '@/app/_lib/home';

export default async function Page() {
  const country = (await headers()).get('x-vercel-ip-country') || undefined;
  const [shorts, news, tables] = await Promise.all([pageShorts('home'), homeNews(country), homeTables(country)]);
  return <HomeClient liveShorts={shorts} heroNews={news.slice(0, 15)} featNews={news.slice(15, 20)} listNews={news.slice(20, 24)} tables={tables} />;
}
