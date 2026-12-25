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
  // Los estilos van dentro de cada página: al cambiar de pestaña no hay que esperar a descargarlos
  build: { inlineStylesheets: 'always' },
  // Las otras pantallas se piden antes de tocarlas: son unos pocos KB
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  // El 3D trabaja en su propio hilo (src/camino/mundo/obrero.ts) y se descarga por partes
  vite: { worker: { format: 'es' } },
  integrations: site ? [sitemap({ filter: (pagina) => !pagina.includes('/app/') })] : [],
});
