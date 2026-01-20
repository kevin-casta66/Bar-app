import { ReportsInterface } from "@/components/reports/reports-interface"
import { appState } from "@/lib/mock-data"

export default async function ReportsPage() {
  // Obtener ventas del último mes
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const sales = appState.sales.filter((sale) => new Date(sale.created_at) >= thirtyDaysAgo)
  const expenses = appState.expenses.filter((exp) => new Date(exp.created_at) >= thirtyDaysAgo)
  const cashRegisters = appState.cashRegisters.filter((cr) => cr.status === "closed" && new Date(cr.opened_at) >= thirtyDaysAgo)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Reportes</h1>
        <p className="text-slate-600 mt-1">Análisis y estadísticas del negocio</p>
      </div>

      <ReportsInterface sales={sales || []} expenses={expenses || []} cashRegisters={cashRegisters || []} />
    </div>
  )
}
