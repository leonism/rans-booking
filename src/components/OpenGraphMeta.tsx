import { useEffect } from 'react';
import type { SystemConfig } from '@/src/types/booking';

interface OpenGraphMetaProps {
  activeView: 'public' | 'admin';
  config: SystemConfig;
}

const DEFAULT_IMAGE_PATH = '/assets/img/opengraph.png';
const DEFAULT_IMAGE_WIDTH = '2400';
const DEFAULT_IMAGE_HEIGHT = '1260';
const DEFAULT_SITE_NAME = 'RANS Booking';
const DEFAULT_LOCALE = 'id_ID';

function upsertMeta(
  attr: 'name' | 'property',
  key: string,
  content: string
) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

export function OpenGraphMeta({ activeView, config }: OpenGraphMetaProps) {
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://rans-booking.pages.dev';
    const baseUrl = (config.publicContent?.bookingUrl || origin).replace(/\/+$/, '');
    const imageUrl = `${origin}${DEFAULT_IMAGE_PATH}`;

    const isAdmin = activeView === 'admin';
    const title = isAdmin
      ? `Dashboard Admin | ${config.organizationName || 'Rumah Anak Surga Semarang'}`
      : `Sistem Booking Kunjungan | ${config.organizationName || 'Rumah Anak Surga Semarang'}`;
    const description = isAdmin
      ? `Area administrasi ${DEFAULT_SITE_NAME} untuk mengelola reservasi, konfigurasi, dan operasional kunjungan.`
      : 'Sistem reservasi dan manajemen jadwal kunjungan serta donatur untuk Panti Asuhan Rumah Anak Surga Semarang';
    const url = isAdmin ? `${origin}/buna/` : `${baseUrl}/`;
    const robots = isAdmin ? 'noindex,nofollow' : 'index,follow';

    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    upsertLink('canonical', url);

    // Open Graph
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:site_name', DEFAULT_SITE_NAME);
    upsertMeta('property', 'og:locale', DEFAULT_LOCALE);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:secure_url', imageUrl);
    upsertMeta('property', 'og:image:type', 'image/png');
    upsertMeta('property', 'og:image:width', DEFAULT_IMAGE_WIDTH);
    upsertMeta('property', 'og:image:height', DEFAULT_IMAGE_HEIGHT);
    upsertMeta('property', 'og:image:alt', `Sistem Booking Kunjungan ${config.organizationName || 'Rumah Anak Surga Semarang'}`);

    // Twitter
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:image:alt', `Sistem Booking Kunjungan ${config.organizationName || 'Rumah Anak Surga Semarang'}`);
  }, [activeView, config.organizationName, config.publicContent?.bookingUrl]);

  return null;
}
