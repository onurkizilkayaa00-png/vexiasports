import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/search'] }],
    sitemap: 'https://vexiasports.com/sitemap.xml',
    host: 'https://vexiasports.com',
  };
}
