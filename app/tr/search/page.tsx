// /tr/search?q=...: arama (Türkçe). Ortak görünüm: app/_views/SearchView.tsx
import SearchView, { searchMeta } from '@/app/_views/SearchView';

export const metadata = searchMeta('tr');
type Props = { searchParams: Promise<{ q?: string }> };

export default async function Page(props: Props) {
  return SearchView(props, 'tr');
}
