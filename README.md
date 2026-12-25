# Kotomichi 言道

Web en español para aprender japonés desde cero hasta el nivel N5 y empezar a hablarlo.

**Verla:** https://alvarog-code.github.io/kotomichi/

**Estado:** muestra del diseño. Están la portada, el camino en 3D con sus ocho paradas, la habitación de Inicio y un ejemplo de cada pestaña, para ordenador y móvil. Todavía no hay lecciones ni cuentas, y el japonés de los ejemplos está pendiente de revisión nativa.

- [Decisiones y comprobaciones](docs/decisiones.md)
- Logos: [primeras propuestas](docs/logos/propuestas.html) y [variantes del rollo](docs/logos/rollo-variantes.html)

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
| `npm test` | Prueba los datos y las letras |
| `npm run test:web` | Prueba la web compilada con Chrome: errores, accesibilidad, enlaces y ajustes |
| `npm run letras` | Vuelve a recortar las letras. Hace falta al añadir kanji nuevos |
| `npm run imagenes` | Crea los iconos a partir del logo |
| `npm run fotos` | Fotografía las islas en 3D para la versión sin 3D y crea la imagen para compartir. Necesita `npm run dev` abierto |
| `npm run fuji` | Vuelve a esculpir el relieve y la pintura del monte Fuji. Solo hace falta si se cambia la montaña |

Astro solo deja abrir un `npm run preview` a la vez. Si hay uno abierto, `npm run test:web` no arranca: ciérralo antes.

El 3D está en `src/camino/mundo/`: `piezas.ts` son las formas, `islas.ts` monta cada isla, `habitacion.ts` la de Inicio, `suelos.ts` pinta los suelos y `escena.ts` coloca todo en la página. Los sonidos se generan en `src/lib/sonido.ts`, sin archivos.

La dirección pública se pone en la variable `SITE_URL` al compilar. Con ella se crean el mapa del sitio y las direcciones canónicas.

Al subir cambios a `main`, `.github/workflows/publicar.yml` revisa, compila y publica en GitHub Pages. Como allí la web vive en `/kotomichi/`, `scripts/subcarpeta.mjs` adapta las rutas.

El proyecto se desarrolla con ayuda de IA (Claude).
