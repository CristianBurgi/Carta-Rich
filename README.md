# Carta Rich

Carta digital de Rich Burger. Vite + React + Supabase.

## Levantarlo en local

Requiere Node 20.6 o más nuevo.

```
npm install
cp .env.example .env   # completar con los datos de Supabase
npm run dev
```

## Configurar Supabase (una sola vez)

1. Crear un proyecto en supabase.com.
2. En **SQL Editor**, correr `supabase/schema.sql` y después `supabase/seed.sql`.
   - `seed.sql` arranca con un `truncate`: **borra todo lo cargado**. Correrlo solo en la instalación inicial.
3. En **Authentication → Users**, crear el usuario admin a mano (Add user, con email y contraseña).
4. En **Authentication → Sign In / Providers**, **desactivar "Allow new users to sign up"**. Si queda activado, cualquiera podría registrarse y tendría permisos de admin.
5. En **Project Settings → API**, copiar la Project URL y la anon (public) key al `.env`.
6. Si la base se creó antes de la Fase 4 (panel admin), correr también `supabase/fase-4.sql`. Agrega la policy de storage que hace falta para borrar fotos viejas del bucket. `schema.sql` ya la incluye.

## Panel admin

En `/admin` (por ejemplo `https://<dominio>/admin`). Se ingresa con el usuario creado en el paso 3. Si hace falta cambiar la contraseña, se hace desde Supabase (**Authentication → Users**).

- **Productos:** tocar el precio para editarlo ahí mismo (Enter o salir del campo guarda). Los interruptores y las flechas ↑ ↓ guardan al tocarlos. Tocar el nombre abre la ficha completa, con la foto.
- **Fotos:** se comprimen en el celular antes de subir (JPEG, 1000 px como máximo, menos de 200 KB). Al reemplazarlas o borrar el producto, la vieja se borra del bucket.
- **Categorías, Promo, Locales y redes:** cada pestaña guarda con su botón o al tocar el interruptor.

El panel va en un chunk aparte (`React.lazy`), así que no suma peso a la carta pública.

## Keep-alive de Supabase

El plan gratuito de Supabase pausa el proyecto si tiene poca actividad durante 7 días ([docs](https://supabase.com/docs/guides/platform/free-project-pausing)). Si se pausa, la carta deja de cargar.

Para evitarlo, un cron de Vercel llama una vez por día a `/api/keepalive`, que hace una lectura con la anon key. Se configura en `vercel.json`: corre todos los días entre las 12:00 y las 12:59 UTC (9 a 10 de Argentina). El plan Hobby solo garantiza la hora, no el minuto. Los crons corren solo en producción, no en los previews.

- **Ver que corre:** en Vercel, **proyecto → Observability → Schedules → pestaña Cron Jobs → View Logs**. Cada ejecución aparece como un pedido a `/api/keepalive` con estado 200. Un 500 indica que Supabase no respondió.
- **Probarlo a mano:** abrir `https://carta-rich.vercel.app/api/keepalive`. Tiene que mostrar `{"ok":true}`.
- **Si Supabase igual se pausó:** en [supabase.com/dashboard](https://supabase.com/dashboard), entrar a la organización, elegir el proyecto y tocar **Resume project**. Tarda unos minutos. Un proyecto pausado se puede recuperar hasta un año después.
- Las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` de Vercel las usan tanto el build como esta función.

## Verificar

```
node --env-file=.env scripts/check-seed.js
```

Con la anon key, comprueba que hay 9 categorías, 61 productos y empanadas con 3 opciones, y que no se puede insertar, modificar ni subir fotos.

Ojo: con la anon key un update **no da error**: la RLS lo deja sin filas. Por eso el panel pide de vuelta la fila en cada update o delete; si no vuelve ninguna, asume que la sesión venció.

### Prueba manual: categoría oculta

Con la anon key no se puede ocultar una categoría, así que esto se prueba a mano:

1. En **Table Editor → categories**, poner `visible = false` en "Papas".
2. Correr el script: tiene que dar `FALLA 9 categorías (hay 8)` y `FALLA 61 productos (hay 55)`, porque los 6 productos de Papas dejan de verse.
3. Volver a poner `visible = true` en "Papas" y correr el script otra vez: todo `OK`.
