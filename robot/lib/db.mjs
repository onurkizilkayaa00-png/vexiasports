// Supabase veritabanına REST (PostgREST) üzerinden erişim.
// Gizli anahtar sadece "apikey" başlığında gönderilir (yeni sb_secret anahtarları JWT değildir).

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_SECRET_KEY || '';

function headers(extra = {}) {
  return { apikey: KEY, 'content-type': 'application/json', ...extra };
}

async function call(method, path, body, prefer) {
  const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    method,
    headers: headers(prefer ? { prefer } : {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`DB ${method} ${path.split('?')[0]} -> ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

export const db = {
  configured: () => !!URL_BASE && !!KEY,
  select: (path) => call('GET', path),
  insert: (table, rows, { returning = true, upsertOn, ignoreDuplicates = false } = {}) => {
    const prefer = [
      returning ? 'return=representation' : 'return=minimal',
      upsertOn ? `resolution=${ignoreDuplicates ? 'ignore' : 'merge'}-duplicates` : '',
    ]
      .filter(Boolean)
      .join(',');
    const q = upsertOn ? `?on_conflict=${upsertOn}` : '';
    return call('POST', `${table}${q}`, rows, prefer);
  },
  update: (path, patch) => call('PATCH', path, patch, 'return=minimal'),
  remove: (path) => call('DELETE', path, undefined, 'return=minimal'),
};

// Kaynak listesini veritabanıyla eşitler, { feed_url: id } döner
export async function syncSources(sources) {
  const rows = sources.map((s) => ({
    name: s.name,
    site_url: s.site,
    feed_url: s.feed,
    lang: s.lang,
    country: s.scope === 'local' ? s.country || s.lang : null,
    scope: s.scope,
    category: s.category,
    active: true,
  }));
  // Aynı akış adresi iki kez yazılmışsa tek kayıt gönder (aksi hâlde veritabanı tüm isteği reddeder)
  const unique = [...new Map(rows.map((r) => [r.feed_url, r])).values()];
  const saved = await db.insert('sources', unique, { upsertOn: 'feed_url' });
  return Object.fromEntries(saved.map((r) => [r.feed_url, r.id]));
}
