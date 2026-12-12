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

## Verificar

```
node --env-file=.env scripts/check-seed.js
```

Con la anon key, comprueba que hay 9 categorías, 61 productos y empanadas con 3 opciones, y que no se puede insertar.

### Prueba manual: categoría oculta

Con la anon key no se puede ocultar una categoría, así que esto se prueba a mano:

1. En **Table Editor → categories**, poner `visible = false` en "Papas".
2. Correr el script: tiene que dar `FALLA 9 categorías (hay 8)` y `FALLA 61 productos (hay 55)`, porque los 6 productos de Papas dejan de verse.
3. Volver a poner `visible = true` en "Papas" y correr el script otra vez: todo `OK`.
