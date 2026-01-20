import { SuppliesManager } from "@/components/supplies/supplies-manager"
import { appState, mockUserId } from "@/lib/mock-data"

export default async function SuppliesPage() {
  const supplies = appState.supplies

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Insumos</h1>
        <p className="text-slate-600 mt-1">Gestiona el inventario de materias primas</p>
      </div>

      <SuppliesManager supplies={supplies || []} userId={mockUserId} />
    </div>
  )
}
