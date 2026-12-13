// RSS 2.0, Atom ve RDF akışlarını okur (harici kütüphane gerektirmez).
import { decodeEntities, stripTags } from './util.mjs';

function tag(block, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i');
  const m = block.match(re);
  if (!m) return '';
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
}

function attr(block, name, attribute) {
  const re = new RegExp(`<${name}\\b[^>]*\\b${attribute}=["']([^"']+)["'][^>]*>`, 'i');
  return decodeEntities(block.match(re)?.[1] || '');
}

function findImage(block) {
  // media:content / media:thumbnail / enclosure / description içindeki <img>
  const media = block.match(/<media:(?:content|thumbnail)\b[^>]*url=["']([^"']+)["'][^>]*>/gi) || [];
  let best = '';
  let bestW = -1;
  for (const m of media) {
    const url = m.match(/url=["']([^"']+)["']/i)?.[1] || '';
    const w = Number(m.match(/width=["'](\d+)["']/i)?.[1] || 0);
    if (url && !/\.(mp4|mp3|m3u8)(\?|$)/i.test(url) && w >= bestW) {
      best = url;
      bestW = w;
    }
  }
  if (best) return decodeEntities(best);
  const imgTag = decodeEntities(block.match(/<imageUrl>\s*([^<\s]+)\s*<\/imageUrl>/i)?.[1] || '');
  if (/^https?:\/\//i.test(imgTag)) return imgTag;
  const enc = block.match(/<enclosure\b[^>]*type=["']image[^"']*["'][^>]*>/i)?.[0];
  if (enc) return decodeEntities(enc.match(/url=["']([^"']+)["']/i)?.[1] || '');
  const img = decodeEntities(block).match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
  return img || '';
}

export function parseFeed(xml) {
  const items = [];
  const isAtom = /<feed\b[^>]*xmlns=["']http:\/\/www\.w3\.org\/2005\/Atom/i.test(xml) && !/<item\b/i.test(xml);
  const blocks = isAtom ? xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [] : xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (const b of blocks) {
    const title = stripTags(tag(b, 'title'));
    let link = isAtom ? attr(b, 'link', 'href') : stripTags(tag(b, 'link'));
    if (!link) link = stripTags(tag(b, 'guid'));
    if (!title || !/^https?:\/\//i.test(link)) continue;
    let rawDesc = tag(b, 'description') || tag(b, 'summary') || tag(b, 'content:encoded') || tag(b, 'content');
    if (/&lt;\/?[a-z]/i.test(rawDesc)) rawDesc = decodeEntities(rawDesc); // HTML'i kaçışlı yazan akışlar
    const dateStr = tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'published') || tag(b, 'updated');
    const date = dateStr ? new Date(stripTags(dateStr)) : null;
    items.push({
      title,
      url: link.trim(),
      description: stripTags(rawDesc).slice(0, 600),
      image: findImage(b),
      published_at: date && !isNaN(date.getTime()) ? date.toISOString() : null,
    });
  }
  return items;
}
