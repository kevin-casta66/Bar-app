import { ExpensesManager } from "@/components/expenses/expenses-manager"
import { appState, mockUserId } from "@/lib/mock-data"

export default async function ExpensesPage() {
  const expenses = appState.expenses.slice(0, 50)
  const categories = appState.expenseCategories
  const activeCashRegister = appState.cashRegisters.find((cr) => cr.status === "open") || null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Egresos</h1>
        <p className="text-slate-600 mt-1">Registra y gestiona los gastos del bar</p>
      </div>

      <ExpensesManager
        expenses={expenses || []}
        categories={categories || []}
        activeCashRegister={activeCashRegister}
        userId={mockUserId}
      />
    </div>
  )
}
