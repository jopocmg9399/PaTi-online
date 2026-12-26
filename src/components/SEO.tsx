import React, { useEffect } from 'react';
import { getCachedActiveCountryProfile } from '../config/countryProfiles';

export interface SEOAlternateLink {
  type: string;
  href: string;
  title?: string;
}

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: string;
  keywords?: string[] | string;
  url?: string;
  price?: number;
  currency?: string;
  availability?: string;
  storeName?: string;
  location?: string;
  category?: string;
  schemaData?: Record<string, any> | null;
  alternateLinks?: SEOAlternateLink[];
  children?: React.ReactNode;
}

export default function SEO({
  title,
  description,
  image,
  type = 'website',
  keywords,
  url,
  schemaData,
  alternateLinks,
}: SEOProps) {
  const activeCountry = getCachedActiveCountryProfile();
  const isCuba = activeCountry.code === 'CU';
  const resolvedTitle =
    title ||
    (isCuba
      ? 'PaTí - Directorio de Tiendas y Comercios Locales en Cuba'
      : `PaTí - Directorio de Tiendas y Comercios Locales en ${activeCountry.name}`);
  const resolvedDescription =
    description ||
    (isCuba
      ? 'Directorio y catálogo de tiendas y mipymes en Cuba.'
      : `Directorio y catálogo de tiendas y comercios en ${activeCountry.name}.`);

  useEffect(() => {
    document.title = resolvedTitle;

    const setMeta = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const resolvedUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
    const absImage =
      image && typeof window !== 'undefined' && image.startsWith('/')
        ? `${window.location.origin}${image}`
        : image;

    if (resolvedDescription) {
      setMeta('description', resolvedDescription);
      setMeta('og:description', resolvedDescription, true);
      setMeta('twitter:description', resolvedDescription);
    }
    if (resolvedTitle) {
      setMeta('og:title', resolvedTitle, true);
      setMeta('twitter:title', resolvedTitle);
    }
    setMeta('og:type', type || 'website', true);
    setMeta('og:site_name', 'PaTí Plaza Digital', true);
    if (resolvedUrl) {
      setMeta('og:url', resolvedUrl, true);
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', resolvedUrl);
    }
    if (absImage) {
      setMeta('og:image', absImage, true);
      setMeta('twitter:image', absImage);
      setMeta('twitter:card', 'summary_large_image');
    } else {
      setMeta('twitter:card', 'summary');
    }
    if (keywords) {
      const kwStr = Array.isArray(keywords) ? keywords.join(', ') : keywords;
      setMeta('keywords', kwStr);
    }

    // Schema.org JSON-LD injection
    const existingScript = document.getElementById('pati-seo-jsonld');
    if (schemaData) {
      const script = existingScript || document.createElement('script');
      script.id = 'pati-seo-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(schemaData);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    // Discovery <link rel="alternate"> tags for AI Shopping Assistants (Markdown / JSON / UCP)
    document.querySelectorAll('link[data-pati-ai-alt="true"]').forEach((el) => el.remove());
    if (alternateLinks && alternateLinks.length > 0) {
      alternateLinks.forEach((linkDef) => {
        if (!linkDef.href) return;
        const linkEl = document.createElement('link');
        linkEl.setAttribute('rel', 'alternate');
        linkEl.setAttribute('type', linkDef.type);
        linkEl.setAttribute('href', linkDef.href);
        if (linkDef.title) linkEl.setAttribute('title', linkDef.title);
        linkEl.setAttribute('data-pati-ai-alt', 'true');
        document.head.appendChild(linkEl);
      });
    }
  }, [resolvedTitle, resolvedDescription, image, type, keywords, url, schemaData, alternateLinks]);

  return null;
}
