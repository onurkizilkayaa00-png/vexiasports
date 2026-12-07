// Ana sayfa: tasarım HomeClient.tsx'te; sunucu canlı Shorts'u (50) hazırlar.
import HomeClient from './HomeClient';
import { pageShorts } from '@/app/_lib/sports';

export const revalidate = 1800;

export default async function Page() {
  return <HomeClient liveShorts={await pageShorts('home')} />;
}
