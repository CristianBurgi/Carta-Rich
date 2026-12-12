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
