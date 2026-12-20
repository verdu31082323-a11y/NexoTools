import { useEffect } from 'react';

export interface SEOOptions {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
}

const BASE_URL = 'https://nexotools.app';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function useSEO({ title, description, path = '/', type = 'website' }: SEOOptions): void {
  useEffect(() => {
    const fullTitle = title.includes('NexoTools') ? title : `${title} | NexoTools`;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const origin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? window.location.origin
        : BASE_URL;
    const canonicalUrl = `${origin}${cleanPath === '/' ? '/' : cleanPath}`;

    document.title = fullTitle;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', fullTitle);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', fullTitle);
    upsertMetaTag('name', 'twitter:description', description);
    upsertCanonical(canonicalUrl);
  }, [title, description, path, type]);
}
