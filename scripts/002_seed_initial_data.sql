-- Insertar categorías iniciales
INSERT INTO public.categories (name, description) VALUES
  ('Bebidas Calientes', 'Café, té, chocolate'),
  ('Bebidas Frías', 'Refrescos, jugos, agua'),
  ('Cócteles', 'Bebidas alcohólicas preparadas'),
  ('Cervezas', 'Cervezas nacionales e importadas'),
  ('Vinos', 'Vinos tintos, blancos, rosados'),
  ('Licores', 'Licores y destilados'),
  ('Snacks', 'Botanas y aperitivos'),
  ('Postres', 'Postres y dulces')
ON CONFLICT (name) DO NOTHING;

-- Insertar categorías de egresos iniciales
INSERT INTO public.expense_categories (name, description) VALUES
  ('Compras', 'Compra de insumos y productos'),
  ('Servicios', 'Luz, agua, internet, etc.'),
  ('Mantenimiento', 'Reparaciones y mantenimiento'),
  ('Salarios', 'Pagos a empleados'),
  ('Marketing', 'Publicidad y promoción'),
  ('Otros', 'Gastos varios')
ON CONFLICT (name) DO NOTHING;

-- Insertar insumos iniciales
INSERT INTO public.supplies (name, unit, current_stock, min_stock, unit_cost) VALUES
  ('Café en grano', 'g', 5000, 1000, 0.05),
  ('Leche', 'ml', 10000, 2000, 0.02),
  ('Azúcar', 'g', 3000, 500, 0.01),
  ('Ron blanco', 'ml', 2000, 500, 0.30),
  ('Ron oscuro', 'ml', 2000, 500, 0.35),
  ('Vodka', 'ml', 2000, 500, 0.25),
  ('Tequila', 'ml', 2000, 500, 0.28),
  ('Ginebra', 'ml', 1500, 300, 0.32),
  ('Whisky', 'ml', 1500, 300, 0.40),
  ('Jugo de naranja', 'ml', 5000, 1000, 0.03),
  ('Jugo de limón', 'ml', 3000, 500, 0.04),
  ('Refresco de cola', 'ml', 10000, 2000, 0.02),
  ('Agua mineral', 'ml', 15000, 3000, 0.01),
  ('Hielo', 'g', 20000, 5000, 0.005),
  ('Cerveza lager', 'ml', 15000, 3000, 0.04),
  ('Vino tinto', 'ml', 3000, 500, 0.15),
  ('Vino blanco', 'ml', 2500, 500, 0.15)
ON CONFLICT DO NOTHING;
