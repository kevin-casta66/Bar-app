import { TablesManager } from "@/components/tables/tables-manager"
import { appState, mockUserId } from "@/lib/mock-data"

export default async function TablesPage() {
  const tables = appState.tables

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Gestión de Mesas</h1>
        <p className="text-slate-600 mt-2">Administra las mesas del bar y sus consumos</p>
      </div>

      <TablesManager tables={tables || []} userId={mockUserId} />
    </div>
  )
}
