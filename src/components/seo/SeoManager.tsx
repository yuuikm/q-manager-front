import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { API_BASE_URL } from 'constants/endpoints';
import { trackPageView } from 'utils/analytics';

interface SeoMeta {
  name?: string;
  property?: string;
  content: string;
}

interface SeoPayload {
  path: string;
  title: string;
  canonical: string | null;
  meta: SeoMeta[];
  json_ld: Record<string, unknown>[];
}

const cache = new Map<string, Promise<SeoPayload | null>>();

const loadSeo = (path: string) => {
  if (!cache.has(path)) {
    const url = `${API_BASE_URL}/seo/page?meta_only=1&path=${encodeURIComponent(path)}`;
    cache.set(
      path,
      fetch(url, { headers: { Accept: 'application/json' } })
        .then((response) => (response.ok ? (response.json() as Promise<SeoPayload>) : null))
        .catch(() => null),
    );
  }
  return cache.get(path)!;
};

const applySeo = (payload: SeoPayload) => {
  const head = document.head;
  head.querySelectorAll('[data-seo]').forEach((node) => node.remove());
  document.title = payload.title;

  const fragment = document.createDocumentFragment();
  payload.meta.forEach((item) => {
    const meta = document.createElement('meta');
    meta.setAttribute('data-seo', '');
    if (item.property) meta.setAttribute('property', item.property);
    else if (item.name) meta.setAttribute('name', item.name);
    meta.setAttribute('content', item.content);
    fragment.appendChild(meta);
  });
  if (payload.canonical) {
    const link = document.createElement('link');
    link.setAttribute('data-seo', '');
    link.rel = 'canonical';
    link.href = payload.canonical;
    fragment.appendChild(link);
  }
  payload.json_ld.forEach((schema) => {
    const script = document.createElement('script');
    script.setAttribute('data-seo', '');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    fragment.appendChild(script);
  });
  const pathMeta = document.createElement('meta');
  pathMeta.setAttribute('data-seo', '');
  pathMeta.name = 'seo-path';
  pathMeta.content = payload.path;
  fragment.appendChild(pathMeta);
  head.appendChild(fragment);
};

const SeoManager = () => {
  const { pathname, search } = useLocation();
  const previousUrl = useRef<string | null>(null);

  useEffect(() => {
    const url = window.location.href;
    const referrer = previousUrl.current;
    previousUrl.current = url;
    const renderedPath = document.head.querySelector<HTMLMetaElement>('meta[name="seo-path"]')?.content;

    if (renderedPath === pathname) {
      if (referrer) trackPageView(url, document.title, referrer);
      return;
    }

    let active = true;
    loadSeo(pathname).then((payload) => {
      if (!active) return;
      if (payload) applySeo(payload);
      if (referrer) trackPageView(url, document.title, referrer);
    });
    return () => {
      active = false;
    };
  }, [pathname, search]);

  return null;
};

export default SeoManager;
