# Kotomichi 言道

Web en español para aprender japonés desde cero hasta el nivel N5 y empezar a hablarlo.

**Verla:** https://alvarog-code.github.io/kotomichi/

**Estado:** en construcción. Están la portada, el camino en 3D, las 31 lecciones cortas de la primera parada, que se abren en orden (todavía sin voz), la práctica de kana y las cuentas con Google en pruebas. Kanji, Vocabulario y Clasificación son ejemplos. El curso de N4 llegará más adelante.

- [Decisiones y comprobaciones](docs/decisiones.md)
- Logos: [primeras propuestas](docs/logos/propuestas.html) y [variantes del rollo](docs/logos/rollo-variantes.html)

- [Guía para abrir las cuentas](docs/guia-cuentas.md)
- [Cosas por implementar](docs/pendiente.md)

## Ponerla en marcha

```
npm install
npm run dev
```

Se abre en http://localhost:4321. Usa siempre `npm run`: así se emplea el Node del proyecto.

| Comando | Qué hace |
|---|---|
| `npm run build` | Compila la web en `dist/` |
| `npm run revisar` | Revisa los tipos |
| `npm run build:pruebas` | Compila aparte, en `dist-cuentas/`, la web con las cuentas abiertas y datos inventados. Hace falta antes de `test:web` |
| `npm run probar-copia` | Baja la última copia de seguridad, la abre con la frase y comprueba que se restaura, sin tocar Supabase |
| `npm test` | Prueba los datos, las letras y la seguridad de la base de datos con dos usuarios |
| `npm run test:web` | Prueba la web compilada con Chrome: errores, accesibilidad, enlaces, ajustes y cuentas |
| `npm run letras` | Vuelve a recortar las letras. Hace falta al añadir kanji nuevos |
| `npm run imagenes` | Crea los iconos a partir del logo |
| `npm run fotos` | Fotografía las islas en 3D para la versión sin 3D y crea la imagen para compartir. Necesita `npm run dev` abierto |
| `npm run guiones` | Saca los guiones de los vídeos y las frases que se grabarán, para revisarlos |
| `npm run actores` | Dibuja a los personajes de las lecciones |
| `npm run dibujos` | Fotografía en 3D los dibujos de las tarjetas. Necesita `npm run dev` abierto |
| `npm run fuji` | Vuelve a esculpir el relieve y la pintura del monte Fuji. Solo hace falta si se cambia la montaña |

Astro solo deja abrir un `npm run preview` a la vez. Si hay uno abierto, `npm run test:web` no arranca: ciérralo antes.

El 3D está en `src/camino/mundo/`: `piezas.ts` son las formas, `islas.ts` monta cada isla, `habitacion.ts` la de Inicio, `suelos.ts` pinta los suelos y `escena.ts` coloca todo en la página. Los sonidos se generan en `src/lib/sonido.ts`, sin archivos.

La dirección pública se pone en la variable `SITE_URL` al compilar. Con ella se crean el mapa del sitio y las direcciones canónicas.

Al subir cambios a `main`, `.github/workflows/publicar.yml` revisa, compila y publica en GitHub Pages. Como allí la web vive en `/kotomichi/`, `scripts/subcarpeta.mjs` adapta las rutas.

## Cuentas y seguridad

Sin las variables de `.env.example`, la web funciona igual y las cuentas salen como cerradas. La base de datos está en `supabase/migrations`: todo empieza cerrado, cada persona solo lee lo suyo y el progreso solo lo escriben funciones del servidor. La web lleva una política de contenidos (`scripts/politica.mjs`) que solo admite sus propios guiones.

El proyecto se desarrolla con ayuda de IA (Claude).
