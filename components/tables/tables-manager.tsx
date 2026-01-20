"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, CheckCircle, XCircle, Eye } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Table {
  id: string
  table_number: string
  status: string
  current_total: number
  opened_at: string | null
  closed_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

interface TablesManagerProps {
  tables: Table[]
  userId: string
}

export function TablesManager({ tables, userId }: TablesManagerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [tableNumber, setTableNumber] = useState("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [tableSales, setTableSales] = useState<any[]>([])
  const router = useRouter()

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const supabase = createClient()
    const { error } = await supabase.from("tables").insert({
      table_number: tableNumber,
      notes: notes || null,
    })

    setIsSubmitting(false)

    if (error) {
      alert("Error al crear mesa: " + error.message)
      return
    }

    setTableNumber("")
    setNotes("")
    setIsOpen(false)
    router.refresh()
  }

  const handleUpdateStatus = async (tableId: string, newStatus: string) => {
    const supabase = createClient()

    const updateData: any = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    }

    if (newStatus === "cancelada" || newStatus === "disponible") {
      updateData.current_total = 0
      updateData.closed_at = new Date().toISOString()
    }

    const { error } = await supabase.from("tables").update(updateData).eq("id", tableId)

    if (error) {
      alert("Error al actualizar estado: " + error.message)
      return
    }

    router.refresh()
  }

  const handleViewDetails = async (table: Table) => {
    setSelectedTable(table)

    const supabase = createClient()
    const { data: sales } = await supabase
      .from("sales")
      .select(`
        *,
        sale_items (
          *,
          products (name, price)
        )
      `)
      .eq("table_id", table.id)
      .order("created_at", { ascending: false })

    setTableSales(sales || [])
    setIsDetailsOpen(true)
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
    > = {
      disponible: { label: "Disponible", variant: "outline" },
      ocupada: { label: "Ocupada", variant: "default" },
      pendiente_pago: { label: "Pendiente de Pago", variant: "secondary" },
      cancelada: { label: "Cancelada", variant: "destructive" },
    }

    const config = statusConfig[status] || { label: status, variant: "default" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-sm">
            Total: {tables.length} mesas
          </Badge>
          <Badge variant="secondary" className="text-sm">
            Pendientes: {tables.filter((t) => t.status === "pendiente_pago").length}
          </Badge>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Mesa
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Crear Nueva Mesa</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTable} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="table_number">Número de Mesa *</Label>
                <Input
                  id="table_number"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Ej: Mesa 1, T1, etc."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas (Opcional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notas adicionales sobre la mesa..."
                  rows={3}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                  {isSubmitting ? "Creando..." : "Crear Mesa"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        {tables.map((table) => (
          <Card key={table.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base sm:text-lg">{table.table_number}</CardTitle>
                {getStatusBadge(table.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Total consumido:</span>
                  <span className="text-lg sm:text-xl font-bold text-blue-600">
                    ${Number(table.current_total).toFixed(2)}
                  </span>
                </div>

                {table.notes && (
                  <p className="text-xs sm:text-sm text-slate-500 italic border-l-2 border-slate-300 pl-2">
                    {table.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-col xs:flex-row gap-2">
                {table.status === "pendiente_pago" && (
                  <>
                    <Button
                      size="sm"
                      variant="default"
                      className="flex-1"
                      onClick={() => handleUpdateStatus(table.id, "disponible")}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Pagar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="flex-1"
                      onClick={() => handleUpdateStatus(table.id, "cancelada")}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Cancelar
                    </Button>
                  </>
                )}

                {table.status === "disponible" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => router.push(`/dashboard/sales?table=${table.id}`)}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Agregar Venta
                  </Button>
                )}

                <Button size="sm" variant="ghost" onClick={() => handleViewDetails(table)}>
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Dialog para ver detalles de la mesa */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalles de {selectedTable?.table_number}</DialogTitle>
          </DialogHeader>

          {selectedTable && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-600">Estado</p>
                  <div className="mt-1">{getStatusBadge(selectedTable.status)}</div>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total</p>
                  <p className="text-lg sm:text-xl font-bold text-blue-600">
                    ${Number(selectedTable.current_total).toFixed(2)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3 text-sm sm:text-base">Historial de Ventas</h3>
                {tableSales.length === 0 ? (
                  <p className="text-center text-slate-500 py-4 text-sm">No hay ventas registradas</p>
                ) : (
                  <div className="space-y-2">
                    {tableSales.map((sale) => (
                      <Card key={sale.id}>
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-xs sm:text-sm text-slate-600">
                                {new Date(sale.created_at).toLocaleString("es-MX")}
                              </p>
                              <Badge variant="outline" className="mt-1 text-xs">
                                {sale.payment_method}
                              </Badge>
                            </div>
                            <p className="text-base sm:text-lg font-bold">${Number(sale.total).toFixed(2)}</p>
                          </div>

                          <div className="mt-2 space-y-1">
                            {sale.sale_items?.map((item: any) => (
                              <div key={item.id} className="flex justify-between text-xs sm:text-sm">
                                <span>
                                  {item.quantity}x {item.products?.name}
                                </span>
                                <span className="text-slate-600">${Number(item.subtotal).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
