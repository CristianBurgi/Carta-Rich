-- Carta Rich: esquema. Correr una vez en el SQL Editor de Supabase, antes de seed.sql.

create table categories (
  id bigint generated always as identity primary key,
  name text not null,
  sort_order int not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table products (
  id bigint generated always as identity primary key,
  category_id bigint not null references categories (id) on delete restrict,
  name text not null,
  description text,
  price integer, -- pesos, sin decimales; null si usa options
  options jsonb, -- ej: [{"label":"Unidad","price":2500}]
  image_url text,
  in_stock boolean not null default true,
  visible boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now(),
  check (price is not null or options is not null)
);

create index on products (category_id);

create table locations (
  id bigint generated always as identity primary key,
  name text not null,
  address text,
  maps_url text,
  sort_order int not null default 0
);

-- Tablas de una sola fila: el check impide una segunda fila.
create table promo (
  id int primary key default 1 check (id = 1),
  title text,
  text text,
  price integer,
  image_url text,
  active boolean not null default false
);

create table settings (
  id int primary key default 1 check (id = 1),
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  whatsapp_url text
);

create function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_updated_at
  before update on products
  for each row execute function set_updated_at();
