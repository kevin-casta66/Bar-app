import { CashRegisterManager } from "@/components/cash-register/cash-register-manager"
import { appState, mockUserId } from "@/lib/mock-data"

export default async function CashRegisterPage() {
  // Obtener caja activa
  const activeCashRegister = appState.cashRegisters.find((cr) => cr.status === "open") || null

  // Obtener historial de cajas
  const cashRegisterHistory = appState.cashRegisters.slice(0, 10)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Caja</h1>
        <p className="text-slate-600 mt-1">Gestión de turnos y movimientos de caja</p>
      </div>

      <CashRegisterManager
        activeCashRegister={activeCashRegister}
        cashRegisterHistory={cashRegisterHistory || []}
        userId={mockUserId}
      />
    </div>
  )
}
