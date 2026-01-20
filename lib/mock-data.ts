// Datos hardcodeados para pruebas sin Supabase

export const mockUserId = "mock-user-001"

// Categorías de productos
export const mockCategories = [
  { id: "cat-1", name: "Bebidas", created_at: "2024-01-01T00:00:00Z" },
  { id: "cat-2", name: "Cervezas", created_at: "2024-01-01T00:00:00Z" },
  { id: "cat-3", name: "Cócteles", created_at: "2024-01-01T00:00:00Z" },
  { id: "cat-4", name: "Snacks", created_at: "2024-01-01T00:00:00Z" },
  { id: "cat-5", name: "Comida", created_at: "2024-01-01T00:00:00Z" },
]

// Productos
export const mockProducts = [
  { id: "prod-1", name: "Cerveza Corona", price: 45, description: "Cerveza nacional 355ml", category_id: "cat-2", is_active: true, has_recipe: false, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-2", name: "Cervezas" } },
  { id: "prod-2", name: "Cerveza Modelo", price: 40, description: "Cerveza nacional 355ml", category_id: "cat-2", is_active: true, has_recipe: false, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-2", name: "Cervezas" } },
  { id: "prod-3", name: "Margarita", price: 85, description: "Cóctel de tequila con limón", category_id: "cat-3", is_active: true, has_recipe: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-3", name: "Cócteles" } },
  { id: "prod-4", name: "Mojito", price: 80, description: "Cóctel de ron con hierbabuena", category_id: "cat-3", is_active: true, has_recipe: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-3", name: "Cócteles" } },
  { id: "prod-5", name: "Nachos", price: 60, description: "Nachos con queso", category_id: "cat-4", is_active: true, has_recipe: false, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-4", name: "Snacks" } },
  { id: "prod-6", name: "Alitas", price: 95, description: "Alitas de pollo picantes", category_id: "cat-5", is_active: true, has_recipe: true, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-5", name: "Comida" } },
  { id: "prod-7", name: "Refresco", price: 25, description: "Refresco en lata", category_id: "cat-1", is_active: true, has_recipe: false, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-1", name: "Bebidas" } },
  { id: "prod-8", name: "Agua", price: 20, description: "Agua mineral", category_id: "cat-1", is_active: true, has_recipe: false, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z", categories: { id: "cat-1", name: "Bebidas" } },
]

// Mesas
export const mockTables = [
  { id: "table-1", table_number: "1", status: "disponible", current_total: 0, opened_at: null, closed_at: null, notes: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "table-2", table_number: "2", status: "ocupada", current_total: 250, opened_at: "2026-01-09T18:00:00Z", closed_at: null, notes: "Mesa VIP", created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T18:00:00Z" },
  { id: "table-3", table_number: "3", status: "disponible", current_total: 0, opened_at: null, closed_at: null, notes: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "table-4", table_number: "4", status: "pendiente_pago", current_total: 450, opened_at: "2026-01-09T17:30:00Z", closed_at: null, notes: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T19:00:00Z" },
  { id: "table-5", table_number: "5", status: "disponible", current_total: 0, opened_at: null, closed_at: null, notes: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2024-01-01T00:00:00Z" },
  { id: "table-6", table_number: "6", status: "ocupada", current_total: 180, opened_at: "2026-01-09T19:15:00Z", closed_at: null, notes: null, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T19:15:00Z" },
]

// Cajas registradoras
export const mockCashRegisters = [
  { id: "cash-1", user_id: mockUserId, opening_amount: 500, closing_amount: 2350, expected_amount: 2350, difference: 0, opened_at: "2026-01-08T09:00:00Z", closed_at: "2026-01-08T22:00:00Z", status: "closed", notes: "Turno sin novedades", created_at: "2026-01-08T09:00:00Z", updated_at: "2026-01-08T22:00:00Z", profiles: { full_name: "Usuario Demo" } },
  { id: "cash-2", user_id: mockUserId, opening_amount: 500, closing_amount: 1980, expected_amount: 2000, difference: -20, opened_at: "2026-01-07T09:00:00Z", closed_at: "2026-01-07T22:00:00Z", status: "closed", notes: "Diferencia de $20", created_at: "2026-01-07T09:00:00Z", updated_at: "2026-01-07T22:00:00Z", profiles: { full_name: "Usuario Demo" } },
  { id: "cash-3", user_id: mockUserId, opening_amount: 1000, closing_amount: null, expected_amount: null, difference: null, opened_at: "2026-01-09T09:00:00Z", closed_at: null, status: "open", notes: null, created_at: "2026-01-09T09:00:00Z", updated_at: "2026-01-09T09:00:00Z", profiles: { full_name: "Usuario Demo" } },
]

// Categorías de egresos
export const mockExpenseCategories = [
  { id: "exp-cat-1", name: "Servicios", created_at: "2024-01-01T00:00:00Z" },
  { id: "exp-cat-2", name: "Compras", created_at: "2024-01-01T00:00:00Z" },
  { id: "exp-cat-3", name: "Mantenimiento", created_at: "2024-01-01T00:00:00Z" },
  { id: "exp-cat-4", name: "Nómina", created_at: "2024-01-01T00:00:00Z" },
  { id: "exp-cat-5", name: "Otros", created_at: "2024-01-01T00:00:00Z" },
]

// Egresos
export const mockExpenses = [
  { id: "exp-1", amount: 150, description: "Compra de hielo", payment_method: "efectivo", category_id: "exp-cat-2", user_id: mockUserId, cash_register_id: "cash-3", created_at: "2026-01-09T10:00:00Z", expense_categories: { name: "Compras" }, profiles: { full_name: "Usuario Demo" }, cash_registers: { id: "cash-3" } },
  { id: "exp-2", amount: 500, description: "Luz del mes", payment_method: "transferencia", category_id: "exp-cat-1", user_id: mockUserId, cash_register_id: null, created_at: "2026-01-08T14:00:00Z", expense_categories: { name: "Servicios" }, profiles: { full_name: "Usuario Demo" }, cash_registers: null },
  { id: "exp-3", amount: 200, description: "Reparación de silla", payment_method: "efectivo", category_id: "exp-cat-3", user_id: mockUserId, cash_register_id: "cash-1", created_at: "2026-01-08T16:00:00Z", expense_categories: { name: "Mantenimiento" }, profiles: { full_name: "Usuario Demo" }, cash_registers: { id: "cash-1" } },
  { id: "exp-4", amount: 2500, description: "Pago semanal meseros", payment_method: "transferencia", category_id: "exp-cat-4", user_id: mockUserId, cash_register_id: null, created_at: "2026-01-07T18:00:00Z", expense_categories: { name: "Nómina" }, profiles: { full_name: "Usuario Demo" }, cash_registers: null },
]

// Insumos
export const mockSupplies = [
  { id: "supply-1", name: "Tequila", unit: "litro", current_stock: 15, min_stock: 10, unit_cost: 250, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
  { id: "supply-2", name: "Ron", unit: "litro", current_stock: 8, min_stock: 8, unit_cost: 200, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
  { id: "supply-3", name: "Vodka", unit: "litro", current_stock: 12, min_stock: 10, unit_cost: 220, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
  { id: "supply-4", name: "Limones", unit: "kg", current_stock: 5, min_stock: 8, unit_cost: 30, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
  { id: "supply-5", name: "Sal", unit: "kg", current_stock: 3, min_stock: 5, unit_cost: 15, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
  { id: "supply-6", name: "Hierbabuena", unit: "manojo", current_stock: 10, min_stock: 8, unit_cost: 10, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
  { id: "supply-7", name: "Coca Cola", unit: "botella", current_stock: 24, min_stock: 20, unit_cost: 18, created_at: "2024-01-01T00:00:00Z", updated_at: "2026-01-09T00:00:00Z" },
]

// Ventas
export const mockSales = [
  { 
    id: "sale-1", 
    total: 250, 
    payment_method: "efectivo", 
    table_id: "table-2",
    cash_register_id: "cash-3",
    user_id: mockUserId,
    created_at: "2026-01-09T18:30:00Z",
    sale_items: [
      { id: "item-1", sale_id: "sale-1", product_id: "prod-3", quantity: 2, unit_price: 85, products: { name: "Margarita", price: 85 } },
      { id: "item-2", sale_id: "sale-1", product_id: "prod-3", quantity: 1, unit_price: 80, products: { name: "Mojito", price: 80 } }
    ]
  },
  { 
    id: "sale-2", 
    total: 180, 
    payment_method: "tarjeta", 
    table_id: null,
    cash_register_id: "cash-3",
    user_id: mockUserId,
    created_at: "2026-01-09T17:00:00Z",
    sale_items: [
      { id: "item-3", sale_id: "sale-2", product_id: "prod-1", quantity: 4, unit_price: 45, products: { name: "Cerveza Corona", price: 45 } }
    ]
  },
  { 
    id: "sale-3", 
    total: 360, 
    payment_method: "efectivo", 
    table_id: null,
    cash_register_id: "cash-1",
    user_id: mockUserId,
    created_at: "2026-01-08T20:00:00Z",
    sale_items: [
      { id: "item-4", sale_id: "sale-3", product_id: "prod-6", quantity: 2, unit_price: 95, products: { name: "Alitas", price: 95 } },
      { id: "item-5", sale_id: "sale-3", product_id: "prod-3", quantity: 2, unit_price: 85, products: { name: "Margarita", price: 85 } }
    ]
  },
  { 
    id: "sale-4", 
    total: 320, 
    payment_method: "transferencia", 
    table_id: "table-4",
    cash_register_id: "cash-1",
    user_id: mockUserId,
    created_at: "2026-01-08T19:30:00Z",
    sale_items: [
      { id: "item-6", sale_id: "sale-4", product_id: "prod-4", quantity: 4, unit_price: 80, products: { name: "Mojito", price: 80 } }
    ]
  },
  { 
    id: "sale-5", 
    total: 290, 
    payment_method: "efectivo", 
    table_id: null,
    cash_register_id: "cash-1",
    user_id: mockUserId,
    created_at: "2026-01-08T18:00:00Z",
    sale_items: [
      { id: "item-7", sale_id: "sale-5", product_id: "prod-2", quantity: 3, unit_price: 40, products: { name: "Cerveza Modelo", price: 40 } },
      { id: "item-8", sale_id: "sale-5", product_id: "prod-3", quantity: 2, unit_price: 85, products: { name: "Margarita", price: 85 } }
    ]
  },
]

// Estado global para simular la persistencia en memoria
export const appState = {
  products: [...mockProducts],
  categories: [...mockCategories],
  tables: [...mockTables],
  cashRegisters: [...mockCashRegisters],
  expenseCategories: [...mockExpenseCategories],
  expenses: [...mockExpenses],
  supplies: [...mockSupplies],
  sales: [...mockSales],
}

// Helpers para generar IDs únicos
let idCounter = 1000
export const generateId = () => `mock-${Date.now()}-${idCounter++}`
