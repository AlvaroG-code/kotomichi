import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// La dirección definitiva se pone en el alojamiento cuando haya dominio.
// Sin ella no se genera el mapa del sitio ni las direcciones canónicas.
const site = process.env.SITE_URL || undefined;

export default defineConfig({
  site,
  trailingSlash: 'always',
  // Astro 7 quita por defecto los espacios entre elementos en línea. En textos los necesitamos.
  compressHTML: true,
  integrations: site ? [sitemap({ filter: (pagina) => !pagina.includes('/app/') })] : [],
});
