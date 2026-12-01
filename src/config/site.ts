// Ajustes del sitio. Para activar el selector de idioma:
// showLanguageSwitcher: true y añadir "es" y/o "fr" a enabledLocales.
export const site = {
  showLanguageSwitcher: false,
  enabledLocales: ['en'] as readonly string[],
  displayName: 'miguel ramos',
  email: 'hello@miguelramos-cabrera.com',
  // Usa la clave pública de producción si está configurada. La clave de prueba siempre pasa.
  turnstileSiteKey: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '1x00000000000000000000AA',
  links: {
    linkedin: 'https://www.linkedin.com/in/miguel-ramos1',
    scholar: 'https://scholar.google.com/citations?user=7SsnbLUAAAAJ',
  },
};
