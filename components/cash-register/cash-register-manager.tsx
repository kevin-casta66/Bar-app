"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Lock, Unlock } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface CashRegisterManagerProps {
  activeCashRegister: any
  cashRegisterHistory: any[]
  userId: string
}

export function CashRegisterManager({ activeCashRegister, cashRegisterHistory, userId }: CashRegisterManagerProps) {
  const [openingAmount, setOpeningAmount] = useState("")
  const [closingAmount, setClosingAmount] = useState("")
  const [notes, setNotes] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  const handleOpenCashRegister = async () => {
    if (!openingAmount || Number(openingAmount) < 0) {
      alert("Por favor ingresa un monto de apertura válido")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("cash_registers").insert({
        user_id: userId,
        opening_amount: Number(openingAmount),
        status: "open",
      })

      if (error) throw error

      alert("Caja abierta exitosamente")
      setOpeningAmount("")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al abrir caja:", error)
      alert("Error al abrir la caja")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCloseCashRegister = async () => {
    if (!activeCashRegister) return
    if (!closingAmount || Number(closingAmount) < 0) {
      alert("Por favor ingresa un monto de cierre válido")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      // Calcular ventas totales de esta caja
      const { data: sales } = await supabase
        .from("sales")
        .select("total, payment_method")
        .eq("cash_register_id", activeCashRegister.id)

      const cashSales =
        sales?.filter((s) => s.payment_method === "efectivo").reduce((acc, s) => acc + Number(s.total), 0) || 0

      // Calcular egresos en efectivo de esta caja
      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount")
        .eq("cash_register_id", activeCashRegister.id)
        .eq("payment_method", "efectivo")

      const cashExpenses = expenses?.reduce((acc, e) => acc + Number(e.amount), 0) || 0

      const expectedAmount = Number(activeCashRegister.opening_amount) + cashSales - cashExpenses
      const difference = Number(closingAmount) - expectedAmount

      const { error } = await supabase
        .from("cash_registers")
        .update({
          closing_amount: Number(closingAmount),
          expected_amount: expectedAmount,
          difference: difference,
          closed_at: new Date().toISOString(),
          status: "closed",
          notes: notes,
        })
        .eq("id", activeCashRegister.id)

      if (error) throw error

      alert(`Caja cerrada exitosamente. Diferencia: $${difference.toFixed(2)}`)
      setClosingAmount("")
      setNotes("")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al cerrar caja:", error)
      alert("Error al cerrar la caja")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Estado actual de la caja */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {activeCashRegister ? (
              <Unlock className="w-5 h-5 text-green-600" />
            ) : (
              <Lock className="w-5 h-5 text-red-600" />
            )}
            Estado de Caja
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeCashRegister ? (
            <>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                <div>
                  <p className="text-sm font-medium text-green-900">Caja Abierta</p>
                  <p className="text-xs text-green-700">
                    Desde: {new Date(activeCashRegister.opened_at).toLocaleString("es-MX")}
                  </p>
                </div>
                <Badge className="bg-green-600">Activa</Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-600">Monto de apertura:</span>
                  <span className="font-semibold">${Number(activeCashRegister.opening_amount).toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label>Monto de Cierre</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={closingAmount}
                  onChange={(e) => setClosingAmount(e.target.value)}
                />
                <Label>Notas (opcional)</Label>
                <Input
                  placeholder="Observaciones sobre el cierre"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <Button
                  className="w-full"
                  variant="destructive"
                  onClick={handleCloseCashRegister}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Cerrando..." : "Cerrar Caja"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <p className="text-sm font-medium text-red-900">Caja Cerrada</p>
                  <p className="text-xs text-red-700">Debes abrir una caja para operar</p>
                </div>
                <Badge variant="destructive">Inactiva</Badge>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label>Monto de Apertura</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                />
                <Button className="w-full" onClick={handleOpenCashRegister} disabled={isProcessing}>
                  {isProcessing ? "Abriendo..." : "Abrir Caja"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Historial de cajas */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Turnos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {cashRegisterHistory.map((register) => (
              <div key={register.id} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={register.status === "open" ? "default" : "secondary"}>
                    {register.status === "open" ? "Abierta" : "Cerrada"}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    {new Date(register.opened_at).toLocaleDateString("es-MX")}
                  </span>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Apertura:</span>
                    <span className="font-medium">${Number(register.opening_amount).toFixed(2)}</span>
                  </div>
                  {register.status === "closed" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Cierre:</span>
                        <span className="font-medium">${Number(register.closing_amount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Diferencia:</span>
                        <span
                          className={`font-medium ${
                            Number(register.difference) === 0
                              ? "text-green-600"
                              : Number(register.difference) > 0
                                ? "text-blue-600"
                                : "text-red-600"
                          }`}
                        >
                          ${Number(register.difference).toFixed(2)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
