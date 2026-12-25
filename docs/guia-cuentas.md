# Guía para abrir las cuentas

Esto lo haces tú, porque son cuentas y claves tuyas. **No me pegues ninguna clave en el chat.** Los nombres de los botones pueden cambiar un poco.

Empieza solo con el proyecto de pruebas. El de verdad se crea igual cuando todo funcione.

## 1. Supabase (unos 10 minutos)

1. Entra en https://supabase.com y crea la cuenta. Activa la verificación en dos pasos.
2. Crea un proyecto llamado `kotomichi-pruebas`, en una región de la Unión Europea (Frankfurt o Irlanda). Guarda la contraseña de la base de datos en tu gestor de contraseñas.
3. Abre **SQL Editor**, pega entero el archivo `supabase/migrations/20261226000000_cuentas.sql` y pulsa **Run**. Tiene que acabar sin errores.
4. En **Table Editor** tienen que salir tres tablas: `profiles`, `lesson_progress` e `item_state`.
5. En **Authentication > URL Configuration**:
   - Site URL: `https://alvarog-code.github.io/kotomichi/app/cuenta/`
   - Redirect URLs: esa misma y `http://localhost:4321/app/cuenta/`
6. En **Authentication > Sign In / Providers**, apaga **Email**. Se encenderá cuando haya dominio para enviar correos.

## 2. Entrar con Google (unos 15 minutos)

1. En https://console.cloud.google.com crea un proyecto llamado `kotomichi`. No hace falta tarjeta.
2. Busca **Google Auth Platform** y rellena la pantalla de acceso: nombre `Kotomichi`, público **Externo** y tu correo de contacto. No pidas permisos extra.
3. En **Clients** crea uno de tipo **Aplicación web**:
   - Orígenes: `https://alvarog-code.github.io` y `http://localhost:4321`
   - URI de redirección: la que enseña Supabase en **Authentication > Sign In / Providers > Google**. Acaba en `/auth/v1/callback`.
4. Copia el ID y el secreto **directamente** de Google a esa pantalla de Supabase, y enciende Google. El secreto solo se ve al crear el cliente.
5. Mientras la aplicación de Google esté «En pruebas», solo entran los correos que añadas en **Público**. Añade el tuyo.

## 3. Probar en tu ordenador

1. Copia `.env.example` como `.env`.
2. Rellénalo. La dirección (`https://….supabase.co`) sale en la portada del proyecto de Supabase, debajo del nombre. La clave **publishable** (`sb_publishable_…`) está en **Settings > API Keys**. La clave **secret** no se usa en ninguna parte.
3. En `PUBLIC_RESPONSABLE` y `PUBLIC_CONTACTO` pon el nombre y el correo que saldrán en la política de privacidad. **Se verán en internet**, así que conviene un correo que no sea el personal.
4. Reinicia `npm run dev` y abre http://localhost:4321/app/cuenta/

## 4. Copias de seguridad (antes de invitar a nadie)

1. Crea en GitHub un repositorio **privado** llamado `kotomichi-copias`.
2. Sube `supabase/copias/copia.yml` a la ruta `.github/workflows/copia.yml`.
3. En **Settings > Secrets and variables > Actions > Secrets** crea:
   - `BASE_DATOS`: en Supabase, botón **Connect**, la dirección **Session pooler**, con tu contraseña puesta.
   - `CLAVE_COPIA`: una frase larga inventada. Guárdala también en tu gestor: sin ella la copia no se puede abrir.
4. En **Actions**, lanza la copia a mano y comprueba que sale en verde.

### Probar que una copia sirve

Ejecuta `npm run probar-copia` y pega la frase. Baja la última copia, la carga en una base de datos vacía dentro de tu ordenador y cuenta las filas. No toca Supabase.

### Restaurar de verdad

Solo si se pierden los datos. En un proyecto **vacío** en el que ya hayas ejecutado el paso 1.3:

```
gpg --decrypt kotomichi-FECHA.sql.gpg > datos.sql
psql "DIRECCION_DEL_PROYECTO_VACIO" --single-transaction -v ON_ERROR_STOP=1 -c "set session_replication_role = replica" -f datos.sql
```

Después compara cuántas filas hay en `profiles` en los dos proyectos y borra `datos.sql`.

## 5. Abrirlas en la web publicada

Cuando lo anterior funcione, en el repositorio `kotomichi`, **Settings > Secrets and variables > Actions > Variables**, crea las mismas de tu `.env`. Con la siguiente publicación aparece «Mi cuenta» en el menú. Si las quitas, las cuentas se cierran.
