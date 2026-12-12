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

-- ============ Seguridad (RLS) ============
-- anon: solo lectura de lo publicado. authenticated (el único admin): todo.

grant select on categories, products, locations, promo, settings to anon;
grant select, insert, update, delete on categories, products, locations, promo, settings to authenticated;

alter table categories enable row level security;
alter table products   enable row level security;
alter table locations  enable row level security;
alter table promo      enable row level security;
alter table settings   enable row level security;

create policy "public read" on categories for select to anon using (visible = true);
create policy "public read" on products   for select to anon using (
  visible = true
  and exists (select 1 from categories c where c.id = products.category_id and c.visible = true)
);
create policy "public read" on locations  for select to anon using (true);
create policy "public read" on promo      for select to anon using (active = true);
create policy "public read" on settings   for select to anon using (true);

create policy "admin all" on categories for all to authenticated using (true) with check (true);
create policy "admin all" on products   for all to authenticated using (true) with check (true);
create policy "admin all" on locations  for all to authenticated using (true) with check (true);
create policy "admin all" on promo      for all to authenticated using (true) with check (true);
create policy "admin all" on settings   for all to authenticated using (true) with check (true);

-- ============ Storage ============
-- Bucket público: las fotos se leen por URL pública sin policy de select.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Storage pide select para borrar archivos (remove); sin esto no borra y no avisa.
create policy "admin select images" on storage.objects
  for select to authenticated using (bucket_id = 'product-images');
create policy "admin insert images" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images');
create policy "admin update images" on storage.objects
  for update to authenticated using (bucket_id = 'product-images');
create policy "admin delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images');
