import { ui, defaultLocale, locales, type Locale, type UiKey } from './ui';

/** Obtiene el idioma a partir de la URL (/es/..., /fr/...; si no, inglés). */
export function getLocaleFromUrl(url: URL): Locale {
  const [, first] = url.pathname.split('/');
  return (locales as readonly string[]).includes(first) ? (first as Locale) : defaultLocale;
}

/** Traduce una clave; si falta en el idioma, cae a inglés. */
export function t(locale: Locale, key: UiKey, params?: Record<string, string | number>): string {
  const text: string = ui[locale]?.[key] ?? ui[defaultLocale][key] ?? key;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m));
}

/** Ruta con el prefijo del idioma (el inglés no lleva prefijo). */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return locale === defaultLocale ? clean : `/${locale}${clean === '/' ? '' : clean}`;
}

/** Ruta actual sin prefijo de idioma. */
export function stripLocale(pathname: string): string {
  const m = pathname.match(/^\/(es|fr)(\/.*)?$/);
  return m ? m[2] || '/' : pathname;
}
