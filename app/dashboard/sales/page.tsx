import { SalesInterface } from "@/components/sales/sales-interface"
import { appState, mockUserId } from "@/lib/mock-data"

export default async function SalesPage() {
  // Verificar que hay una caja abierta
  const cashRegister = appState.cashRegisters.find((cr) => cr.status === "open") || null

  // Obtener productos activos con sus categorías
  const products = appState.products.filter((p) => p.is_active)

  // Obtener categorías para filtrado
  const categories = appState.categories

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Ventas</h1>
        <p className="text-slate-600 mt-1">Registra las ventas del bar</p>
      </div>

      <SalesInterface
        products={products || []}
        categories={categories || []}
        cashRegister={cashRegister}
        userId={mockUserId}
      />
    </div>
  )
}
