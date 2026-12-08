// /search?q=...: arama (İngilizce). Ortak görünüm: app/_views/SearchView.tsx
import SearchView, { searchMeta } from '@/app/_views/SearchView';

export const metadata = searchMeta('en');
type Props = { searchParams: Promise<{ q?: string }> };

export default async function Page(props: Props) {
  return SearchView(props, 'en');
}
