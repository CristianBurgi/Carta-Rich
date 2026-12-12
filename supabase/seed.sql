-- Carta Rich: datos iniciales. Correr después de schema.sql.
-- ATENCIÓN: el truncate borra todo lo cargado. Solo para la instalación inicial.

truncate products, categories, locations, promo, settings restart identity;

insert into categories (name, sort_order) values
  ('Hamburguesas', 1),
  ('Sándwiches', 2),
  ('Papas', 3),
  ('Entradas', 4),
  ('Tacos y empanadas', 5),
  ('Combos desayuno y merienda', 6),
  ('Cafetería', 7),
  ('Tostados', 8),
  ('Bebidas', 9);

insert into products (category_id, name, description, price, sort_order)
select c.id, v.name, v.description, v.price, v.sort_order
from (values
  ('Hamburguesas', 'Americana', 'Medallones de carne, doble cheddar, bacon, cebolla caramelizada y salsa barbacoa.', 15000, 1),
  ('Hamburguesas', 'Azteca', 'Medallones de carne, doble tybo, bacon, palta, huevo, mayonesa y salsa criolla.', 16000, 2),
  ('Hamburguesas', 'Hell''s Burger', 'Medallones de carne, doble tybo, palta, bacon, huevo, mayonesa de jalapeño y salsa criolla.', 16000, 3),
  ('Hamburguesas', 'Tasty', 'Medallones de carne, doble cheddar, bacon, cebolla tasty y salsa tasty.', 13500, 4),
  ('Hamburguesas', 'París', 'Medallones de carne, doble tybo, champiñones, cebolla caramelizada y mayonesa de roquefort.', 16000, 5),
  ('Hamburguesas', 'Argenta', 'Medallones de carne, doble tybo, tomate, lechuga, huevo, bacon y mayonesa casera.', 15000, 6),
  ('Hamburguesas', 'Carne y Queso', 'Medallones de carne, queso tybo o cheddar.', 10500, 7),
  ('Hamburguesas', 'Cheeseburger', 'Medallones de carne, doble cheddar, cebolla brunoise, ketchup y mostaza.', 13000, 8),
  ('Hamburguesas', 'Mistery', 'Medallones de carne, doble cheddar, lechuga, cebolla brunoise, pepino y mayonesa secreta.', 15000, 9),
  ('Hamburguesas', 'Oklahoma', 'Medallones de carne, cebolla smasheada, doble cheddar y mayonesa oklahoma.', 14500, 10),
  ('Hamburguesas', 'Peppers', 'Medallones de carne, provolone, cebolla caramelizada, mix de pimientos y mayonesa de alioli.', 16000, 11),
  ('Hamburguesas', 'BBQ Crispy', 'Medallones de carne, cheddar, cebolla crispy y BBQ.', 15500, 12),
  ('Hamburguesas', 'Clásica', 'Medallones de carne, lechuga, tomate y aderezo.', 13000, 13),
  ('Hamburguesas', 'Veggie', 'Medallones veggie (en todas las opciones de hamburguesa).', 14600, 14),
  ('Hamburguesas', 'Cerdo', 'Medallones de cerdo (en todas las opciones de hamburguesa).', 14600, 15),
  ('Hamburguesas', 'Rich Pork', 'Medallón de cerdo sazonado con mostaza, miel y romero. BBQ, cheddar, pepino, cebolla morada y pan tostado con manteca.', 16000, 16),
  ('Hamburguesas', 'Sweet Pork', 'Medallón de cerdo con morrón ahumado, merken y ají chileno, 2 rodajas de ananá, queso tybo y aderezo de mostaza y miel.', 15500, 17),

  ('Sándwiches', 'Mila de Rich', 'Carne vacuna, tomate, lechuga y aderezos.', 10500, 1),
  ('Sándwiches', 'Mila de Rich Especial', 'Carne vacuna, tomate, lechuga, jamón, queso y aderezos.', 12500, 2),
  ('Sándwiches', 'Lomito', 'Carne vacuna, tomate, lechuga y aderezos.', 12500, 3),
  ('Sándwiches', 'Lomito Especial', 'Carne vacuna, tomate, lechuga, jamón, queso y aderezos.', 14000, 4),

  ('Papas', 'Papitas', null, 7500, 1),
  ('Papas', 'Papas simple', null, 10500, 2),
  ('Papas', 'Gratinadas', 'Queso tybo y cebolla de verdeo.', 12000, 3),
  ('Papas', 'Cheddar', 'Salsa cheddar, bacon y verdeo.', 12000, 4),
  ('Papas', 'Muzza', 'Queso muzzarella, jamón cocido y verdeo.', 12000, 5),
  ('Papas', '4K', 'Muzzarella, tybo, roquefort, provolone y verdeo.', 12000, 6),

  ('Entradas', 'Albondiguitas', '6 albondiguitas con salsa picante de jalapeño.', 14500, 1),
  ('Entradas', 'Muzzarelitas', 'Bastones de muzzarella rebozados.', 12800, 2),
  ('Entradas', 'Chicken Fingers', 'Tiritas de pechuga de pollo rebozadas en cereales.', 14000, 3),
  ('Entradas', 'Aros de cebolla', '10 aros de cebolla por porción + salsa a elección.', 14000, 4),
  ('Entradas', 'Nuggets con papas', '10 nuggets con porción de papas.', 14600, 5),

  ('Tacos y empanadas', 'Trío de tacos', 'Desmenuzado de carne, pollo y cerdo + verduras salteadas.', 15800, 1),

  ('Combos desayuno y merienda', 'Desayuno Light', null, 6200, 1),
  ('Combos desayuno y merienda', 'Super Power', null, 11300, 2),
  ('Combos desayuno y merienda', '2 Medialunas + Infusión', null, 5200, 3),
  ('Combos desayuno y merienda', '2 Tortillas finas + Infusión', null, 5000, 4),
  ('Combos desayuno y merienda', 'Tostado Jamón y Queso + Bebida 350 cc', null, 9900, 5),
  ('Combos desayuno y merienda', 'Tostado Jamón y Queso + Infusión', null, 9900, 6),
  ('Combos desayuno y merienda', 'Tostado Ternera y Queso + Infusión', null, 11500, 7),
  ('Combos desayuno y merienda', 'Tostado Ternera y Queso + Bebida 350 cc', null, 12100, 8),
  ('Combos desayuno y merienda', 'Ternera, Queso, Lechuga y Tomate + Bebida 350 cc', null, 13800, 9),

  ('Cafetería', 'Té', null, 2700, 1),
  ('Cafetería', 'Mate cocido', null, 2700, 2),
  ('Cafetería', 'Café corto', null, 2900, 3),
  ('Cafetería', 'Café largo', null, 3200, 4),
  ('Cafetería', 'Café con leche', null, 3200, 5),
  ('Cafetería', 'Capuccino', null, 3200, 6),
  ('Cafetería', 'Chocolate', null, 3200, 7),
  ('Cafetería', 'Leche manchada', null, 3200, 8),
  ('Cafetería', 'Jugo de naranja 500 cc', null, 5000, 9),
  ('Cafetería', 'Jugo de naranja 220 cc', null, 2200, 10),
  ('Cafetería', 'Medialuna', null, 1500, 11),
  ('Cafetería', 'Medialuna con jamón y queso', null, 2100, 12),
  ('Cafetería', 'Tortilla fina', null, 1300, 13),

  ('Tostados', 'Tostado de queso', null, 6000, 1),
  ('Tostados', 'Tostado de jamón y queso', null, 7000, 2),
  ('Tostados', 'Tostado de ternera y queso', null, 7600, 3),
  ('Tostados', 'Tostado de ternera, queso, lechuga y tomate', null, 8000, 4),
  ('Tostados', 'Ciabatta con cantimpalo, queso tybo y rodajas de pepino', null, 8500, 5)
) as v (category, name, description, price, sort_order)
join categories c on c.name = v.category;

-- Empanadas: sin precio único, con opciones.
insert into products (category_id, name, description, price, options, sort_order)
select id, 'Empanadas fritas', 'Carne, pollo o jamón y queso.', null,
  '[{"label":"Unidad","price":2500},{"label":"Media docena","price":13500},{"label":"Docena","price":22500}]'::jsonb,
  2
from categories where name = 'Tacos y empanadas';

insert into locations (name, sort_order) values
  ('Centro', 1),
  ('Tafí Viejo', 2),
  ('Yerba Buena', 3);

insert into settings (instagram_url) values ('https://instagram.com/rich.tuc');

insert into promo (active) values (false);
