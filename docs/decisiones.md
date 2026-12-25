# Decisiones y comprobaciones

## 25 de diciembre de 2026, fase 0

| Tema | Resultado | Estado |
|---|---|---|
| Objetivo del primer año | Portfolio y uso propio | Decidido |
| `kotomichi.com` | Registrado por otra persona | No disponible |
| `kotomichi.app` | No consta como registrado (RDAP) | Confirmar al comprar |
| `kotomichi.es` | Sin servidores DNS, pero no confirmado | Mirar en dominios.es |
| Otra app o web llamada Kotomichi | Ninguna en una búsqueda general | Falta mirar OEPM y EUIPO |
| Shippori Mincho, Zen Kaku Gothic New y Klee One | SIL Open Font License 1.1 | Confirmado en google/fonts |
| Google Text-to-Speech y menores de 18 | Google lo lista en "Pre-Trained APIs", fuera de "Generative AI Services", que es donde está el límite de edad | Es una deducción nuestra. No usar voces Gemini ni Chirp sin revisarlo |
| Acento japonés en voces Neural2 | La documentación no dice qué voces lo admiten | Se comprueba con la prueba de voz |
| Voces de VOICEVOX | Uso comercial con crédito, pero cada personaje tiene normas propias | Leer las del personaje si se elige |
| Web del JLPT | En mantenimiento | Repetir antes de cerrar la sección 1 |

## 25 de diciembre de 2026, fase 1, entrega 1

| Tema | Resultado | Estado |
|---|---|---|
| Logo | "El rollo colgado" (`docs/logos/rollo-colgado*.svg`) | Decidido. Los colores cambian con el rediseño |
| Astro 7 en lugar de Astro 6 | La 6 tenía 7 avisos de seguridad sin arreglo | Decidido |
| Node | Astro 7 pide 22.23.4 o más. Se instala el 22.24.0 dentro del proyecto, sin tocar el del equipo | Usar siempre `npm run` |
| Avisos de `npm audit` | Quedan los de `svgo` y sus dependencias, que llegan con Astro y no tienen arreglo publicado. Solo actúan al compilar y con dibujos nuestros | Revisar al actualizar Astro |
| Peso de las letras | De unos 21 MB en origen a unos 170 KB, con solo los caracteres usados | `npm run letras` si se añade texto |
| Política de contenidos (CSP) | Aún no está. Hay cabeceras básicas en `public/_headers` | Entrega 3 |

## 25 de diciembre de 2026, rediseño

Álvaro pidió unir el Japón clásico y el moderno, que la web fuera llamativa, usar Three.js y que el camino bajara en vertical. Esto sustituye a la parte D del plan (el rollo horizontal de papel recortado).

| Tema | Resultado | Estado |
|---|---|---|
| Idea central | Islas en miniatura en 3D. Cada una junta algo clásico y algo de hoy | Hecho |
| Camino | Vertical, en zigzag, con losas entre paradas. Inspirado en la disposición de LingoDeer, sin copiar sus dibujos, iconos ni textos | Hecho |
| Cielo | Pasa del día a la noche y al amanecer al bajar. Los bordes son las nubes de los rollos antiguos | Hecho |
| Colores | Tinta, ultramar 群青, amarillo 山吹, rosa 躑躅, turquesa 浅葱 y bermellón 朱. El bermellón ya no es solo para sellos | Decidido |
| Letras | Dela Gothic One para títulos en español y Shippori Mincho para los títulos en japonés, porque la gruesa empasta los kanji | Decidido |
| Modelos 3D | Hechos por código en `src/camino/mundo/`, sin modelos de terceros | Hecho |
| Sin 3D | Se ven fotografías de las mismas islas (`npm run fotos`). Pasa si el equipo es modesto, no hay WebGL, se pide menos movimiento o va lento. Se puede elegir en Ajustes | Hecho |
| 3D en el móvil | Apagado al principio, porque Lighthouse en móvil daba 51. Encendido después, ver «Móvil y sonido» | Sustituido |
| Lighthouse de la portada | 98 en ordenador con el 3D encendido y 90 en móvil simulado, con los modelos detallados. Accesibilidad, buenas prácticas y SEO, 100 | Medido |
| Diseño anterior | Copias en `privado/diseno-1/` y `privado/diseno-2/` (antes del fondo nuevo), que no se suben a Git | Borrar cuando no haga falta |
| Fondo | Tramas tradicionales (olas 青海波 y hojas de cáñamo 麻の葉), montes y ciudad en capas, y adornos en 3D: nubes, grullas, carpas, sombrillas, pétalos, tren, luna, faroles y fuegos artificiales. Dibujos propios en `public/fondos/` y `src/camino/mundo/adornos.ts` | Hecho |
| Sin 3D | El fondo conserva tramas y paisaje, pero no los adornos | Hecho |
| Nubes | Esponjosas, no de barras como en los rollos antiguos: a Álvaro le parecían cilindros | Decidido |
| Acabado del 3D | Miniatura detallada, no juguete: ventanas, balcones, tejas, azulejo, roca, personas con rasgos y ropa, y sombra de contacto (`asentar.ts`). Se calcula en `src/camino/mundo/acabados.ts`, sin texturas descargadas | Hecho |
| «Las palabras crecen contigo» y viñetas | Animadas con un segundo lienzo (`vitrina.ts`). `animar.ts` marca el ritmo: resalta cada mora y el personaje se mueve con ella. El avance solo se para al elegir un paso | Hecho |
| Menos movimiento | Con esa preferencia o con las animaciones apagadas en Ajustes, las dos secciones quedan quietas y con imágenes | Probado |
| Sección "Lo que conviene saber antes" | Quitada de la portada a petición de Álvaro | Decidido |

## 25 de diciembre de 2026, detalle, tarjetas y pestañas

| Tema | Decisión | Estado |
|---|---|---|
| Monte Fuji | Relieve esculpido con `npm run fuji`: una simulación de lluvia abre los barrancos y de ahí salen color, nieve, senda y bosque. Se guarda en `public/fuji` (unos 630 KB) y solo se descarga al acercarse a la isla. Lleva unos mil abetos y refugios de montaña. Si falla la descarga, se queda la foto | Hecho |
| Hierba | `hierba.ts` planta briznas, plumeros, tréboles, hojas anchas, margaritas y campanillas donde el suelo está libre, y el viento las mueve. El canto de las islas enseña la tierra | Hecho |
| Tarjetas | Clase `.tablilla`: placa gruesa, girada hacia su isla, que se endereza al pasar el ratón. Las viñetas tienen grosor | Hecho |
| Márgenes | El contenido se centra y no pasa de 98 rem en pantallas anchas. Los adornos importantes ya no se cortan en el borde; las nubes sí, a propósito | Hecho |
| Menú en la portada | Botón «Menú» que abre el mismo lateral de la aplicación. También en la 404. Funciona sin JavaScript | Hecho |
| Pestañas | Cada una con su escena 3D y un ejemplo que se puede usar: tabla de kana, trazos de kanji, mazo de palabras, carrera semanal y pasaporte. Van marcados como «Ejemplo» y salen de `src/data/ejemplos.ts` | Hecho |
| Movimiento de los ejemplos | Avanzan solos, esperan con el ratón encima y se detienen al tocarlos. Con «menos movimiento» no hay nada automático | Hecho |
| Trazos de los kanji | Dibujos propios y simplificados. En la entrega 4 se decidirá si se usan los de KanjiVG (CC BY-SA) | Provisional |
| Acento y frases de los ejemplos | Puestos por mí, sin contrastar todavía en dos fuentes ni revisión nativa | Pendiente |

## 25 de diciembre de 2026, Inicio, suelos y logo

| Tema | Decisión | Estado |
|---|---|---|
| Para qué sirve Inicio | Decir de un vistazo qué toca hoy. La portada presenta la web, Camino es el mapa e Inicio es el plan del día | Decidido |
| Diseño de Inicio | Una habitación japonesa en 3D (`habitacion.ts`) donde cada objeto cuenta algo: pergamino, palabra del día; bonsái, racha; daruma, meta; tarjetas y libro, repaso y lección. Reaccionan al señalar su nota y se presentan solos hasta que se toca algo | Hecho |
| Momento del día | El saludo, el cielo y la luz cambian con la hora del equipo: mañana, tarde, atardecer y noche. El tema oscuro usa siempre la noche | Hecho |
| Datos de Inicio | Inventados y marcados como «Ejemplo» (`src/data/hoy.ts`). Los de verdad llegan en las entregas 3 a 6 | Provisional |
| Suelos de las islas | Pintados en `suelos.ts`: aparcamiento en Compras, plano desplegado en La ciudad, callejón mojado en Hablar natural, calendario en Cada día y suelo a cuadros en Gustos. Se quedan como estaban Encuentros, Conectar, El paso, la portada y la 404 | Hecho |
| Nitidez de los suelos | Lienzos de 2048 píxeles y un filtro más nítido al verlos de lado. A 1200 se veían borrosos | Hecho |
| Parpadeo del suelo de la casa | Dos piezas acababan en el mismo plano y la hierba atravesaba las tablas | Corregido |
| Logo | Conviene redibujarlo sin cambiar la idea: el logo y el icono de la pestaña no coinciden y pierden contraste en pequeño. Propuesta en `docs/logos/rollo-refinado.svg`, con comparación al lado | Pendiente de Álvaro |

## 25 de diciembre de 2026, móvil y sonido

| Tema | Decisión | Estado |
|---|---|---|
| Móvil | Se adelanta desde la fase 6: quien reciba el enlace lo abrirá en el teléfono | Hecho en las pantallas actuales |
| Menú en el móvil | Barra fija abajo con Inicio, Camino, Kana, Vocabulario y «Más», que abre el resto | Hecho |
| Kana en el móvil | Una fila por consonante, teclas de 43 píxeles o más y el resultado siempre a la vista | Hecho |
| 3D en el móvil | Encendido, con menos hierba, sombras y texturas más pequeñas. Se enciende solo cuando la página ya ha cargado. Si va lento, baja la calidad sola y al final deja las imágenes | Falta probar en teléfonos reales |
| Sonidos | Generados en `src/lib/sonido.ts`: cuerda en kana (una nota por vocal) y en los pasos de la portada, papel en las tarjetas, pincel en los kanji, sello en el pasaporte, puerta en el menú y una melodía corta al cumplir la meta | Hecho, falta el oído de Álvaro |
| Cuándo suenan | Solo al tocar algo, nunca con lo que se mueve solo. Se apagan desde el menú o Ajustes y el navegador lo recuerda | Probado |
| Publicación | GitHub Pages, como muestra del diseño. El plan y las notas personales no se suben | Preparado |
| Carteles que flotan | Suben y bajan los del camino, el plan de Inicio y las tarjetas de las pestañas, también con el ratón encima: al pararse parecían rotos. Se quedan quietos con «menos movimiento» y al usar el teclado | Probado |
| Letra de Kana | Al pasar a katakana, la あ se da la vuelta y aparece la ア, y el pincel escribe ノ en vez de し. Sin 3D cambia la fotografía | Probado |
| Revisión antes de publicar | Corregido: al volver atrás, Kana y Vocabulario marcaban un botón y enseñaban otra cosa; el pasaporte no cabía en ventanas medianas y la portada se salía en móviles de 320 píxeles. El sonido se puede apagar también en Ajustes | Probado |
| Barra de la portada | Fija arriba, oscura y rematada con tejas, con enlaces a las tres partes y la sección visible en amarillo. También en la 404 y en Créditos | Probado |
| Fluidez | Las piezas de cada isla se juntan por acabado (la mitad de órdenes de dibujo), las islas se montan por pasos y las sombras se recalculan menos veces. El aspecto no cambia | Medido: en El camino, con el procesador frenado 4 veces, de 22 a 13 ms por cuadro al bajar en el móvil simulado y de 30 a 17 en ordenador |
| 3D en su propio hilo | El 3D se construye y se pinta en un proceso aparte del navegador (`obrero.ts`), y los materiales se preparan de uno en uno. Así se puede bajar mientras carga. En Safari y iPhone sigue en la página, por no poder probarlo allí, y solo construye con la página quieta | Medido bajando desde el primer momento en ordenador: en El camino, de 1.364 a 553 ms de parones, y 422 sin 3D |
| Cambio de pestaña | Se cambia de pantalla sin recargar la web (`viaje.ts`). El 3D sigue encendido y guarda lo construido, y en los ratos libres prepara las demás pestañas: al entrar, el modelo ya está. Si aún no da tiempo, sale su fotografía y se funde con el modelo | Probado: unos 30 ms por cambio |
| Nitidez en el móvil | El vigilante confundía los 30 cuadros del reposo con ir lento: bajaba la nitidez a 1,1 y quitaba las sombras. Corregido. Ahora 2,5 puntos por píxel, sombras de 2048 y suelos de 1536, aunque tarde algo más en cargar. Si el móvil no puede, baja a 2 y a 1,5 | Probado en móvil simulado. Falta el iPhone |
| Entrada con el rollo | En la primera carga, el rollo del logo se abre con «ちょっと まってね» y termina de abrirse cuando el 3D ya se mueve (`Telon.astro`, `telon.ts`). No sale al cambiar de pestaña, sin 3D ni con «menos movimiento». Se salta con un toque o una tecla, y a los 5 segundos se abre pase lo que pase | Probado. La frase, pendiente de revisión nativa |
| Arranque del 3D | El motor se pide desde el principio, se crea un solo contexto gráfico y lo que se ve se prepara junto. A cambio, Lighthouse en móvil simulado baja de 87 a 75 | Medido con red simulada: el 3D sale cerca de medio segundo antes |
| iPhone, 3D en su propio hilo | Apagado en Safari. Se activa en un teléfono con `?hilo=1` y se quita con `?hilo=0` | Falta probar en el iPhone |
| Primera entrada | La fotografía y el modelo empiezan en la misma postura y se funden, y los adornos aparecen todos a la vez y de forma suave | Probado |
| 3D en iPhone y Android | El lienzo va pegado a la página para que islas y textos se muevan juntos, con nitidez 1,5, 30 cuadros en reposo y el Fuji a la medida. El ahorro de batería de un iPhone (30 cuadros) ya no apaga el 3D | Falta probar en un iPhone 13 Pro Max y en un Android de verdad |

## 25 de diciembre de 2026, fase 1, entrega 3: cuentas

| Tema | Decisión | Estado |
|---|---|---|
| Entrar | Con Google y, cuando haya dominio, con un enlace al correo. Sin contraseñas: no hay que guardarlas ni recuperarlas | Probado con un Supabase simulado. El 26 de diciembre de 2026 Álvaro entra con Google en el proyecto de pruebas. Falta probar allí descargar y borrar |
| Funciones de servidor | Dentro de PostgreSQL, no en Edge Functions como decía el plan. Así la web no necesita la clave secreta en ningún sitio y las pruebas se ejecutan sin internet | Decidido |
| Permisos | Todo empieza cerrado. Cada persona lee lo suyo y solo puede cambiar alias, dibujo, zona y visibilidad | Probado con dos usuarios y un visitante |
| Tablas | Solo `profiles`, `lesson_progress` e `item_state`. Las de exámenes, puntos e insignias llegan con sus entregas | Decidido |
| Progreso de invitado | Se pasa a la cuenta una vez, preguntando antes: en un ordenador compartido puede ser de otra persona. Llega como mucho a «casi aprendida» | Probado. Se llenará con las lecciones (entrega 4) |
| Edad | 14 años. La ley que la subía a 16 no llegó a aprobarse: caducó en octubre de 2026 al disolverse las Cortes, según fuentes secundarias | Volver a mirarlo antes de abrir |
| Clave de Supabase | Solo la publicable. Si alguien pone otra, la web no compila | Hecho |
| Política de contenidos (CSP) | Dentro de cada página, porque GitHub Pages no admite cabeceras | Probado |
| Dirección compartida | En `alvarog-code.github.io` viven otros proyectos y comparten almacén del navegador: un fallo en uno podría leer la sesión de Kotomichi. Se arregla con dominio propio | Pendiente, antes de invitar a gente |
| Proyecto de pruebas | `kotomichi-pruebas`, en Irlanda (Unión Europea). Un visitante no puede leer las tablas ni usar las funciones | Comprobado contra el proyecto real |
| Copias | Diarias, cifradas, 30 días, en un repositorio privado (`supabase/copias/copia.yml`) | La primera copia sale bien el 26 de diciembre de 2026. Falta probar a restaurarla con `npm run probar-copia` |
| Política de privacidad | Redactada con ayuda de IA, sin revisión legal. El responsable y el contacto los pone Álvaro | Revisar antes de abrir |
