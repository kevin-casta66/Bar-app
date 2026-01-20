-- Crear tabla de mesas para el bar
CREATE TABLE IF NOT EXISTS public.tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('disponible', 'ocupada', 'pendiente_pago', 'cancelada')) DEFAULT 'disponible',
  current_total DECIMAL(10,2) NOT NULL DEFAULT 0,
  opened_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.tables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tables_select_all" ON public.tables FOR SELECT USING (true);
CREATE POLICY "tables_manage_all" ON public.tables FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'cajero', 'bartender'))
);

-- Agregar columna table_id a la tabla de ventas
ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS table_id UUID REFERENCES public.tables(id);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_sales_table_id ON public.sales(table_id);
CREATE INDEX IF NOT EXISTS idx_tables_status ON public.tables(status);

-- Función para actualizar el total de la mesa automáticamente
CREATE OR REPLACE FUNCTION update_table_total()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.table_id IS NOT NULL THEN
    UPDATE public.tables
    SET current_total = (
      SELECT COALESCE(SUM(total), 0)
      FROM public.sales
      WHERE table_id = NEW.table_id
    ),
    status = 'pendiente_pago',
    updated_at = NOW()
    WHERE id = NEW.table_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_sale_created_update_table ON public.sales;
CREATE TRIGGER on_sale_created_update_table
  AFTER INSERT ON public.sales
  FOR EACH ROW
  EXECUTE FUNCTION update_table_total();
