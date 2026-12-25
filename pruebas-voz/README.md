# Prueba de voz

Sirve para decidir la voz de la web con 10 frases, en dos voces cada una (20 audios).

`node pruebas-voz/generar.mjs` solo muestra lo que se enviaría. Con `--generar` crea los audios en `pruebas-voz/audio/`.

Qué hay que decidir al escucharla:

- ¿Se distinguen 橋が y 端が? Si suenan igual, Google no respeta el acento con estas voces y pasamos al plan B.
- ¿Se nota la vocal larga entre おばさん y おばあさん?
- ¿は suena «wa» en la frase 08?
- ¿La voz en español es agradable para un vídeo de un minuto?
