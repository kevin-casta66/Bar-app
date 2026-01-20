"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, TrendingUp, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Supply {
  id: string
  name: string
  unit: string
  current_stock: number
  min_stock: number
  unit_cost: number
}

interface SuppliesManagerProps {
  supplies: Supply[]
  userId: string
}

export function SuppliesManager({ supplies, userId }: SuppliesManagerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMovementOpen, setIsMovementOpen] = useState(false)
  const [editingSupply, setEditingSupply] = useState<Supply | null>(null)
  const [selectedSupply, setSelectedSupply] = useState<Supply | null>(null)

  const [name, setName] = useState("")
  const [unit, setUnit] = useState("")
  const [currentStock, setCurrentStock] = useState("")
  const [minStock, setMinStock] = useState("")
  const [unitCost, setUnitCost] = useState("")

  const [movementType, setMovementType] = useState<"entrada" | "salida" | "ajuste">("entrada")
  const [movementQuantity, setMovementQuantity] = useState("")
  const [movementReason, setMovementReason] = useState("")

  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  const resetForm = () => {
    setName("")
    setUnit("")
    setCurrentStock("")
    setMinStock("")
    setUnitCost("")
    setEditingSupply(null)
  }

  const openEditDialog = (supply: Supply) => {
    setEditingSupply(supply)
    setName(supply.name)
    setUnit(supply.unit)
    setCurrentStock(supply.current_stock.toString())
    setMinStock(supply.min_stock.toString())
    setUnitCost(supply.unit_cost.toString())
    setIsOpen(true)
  }

  const openMovementDialog = (supply: Supply) => {
    setSelectedSupply(supply)
    setMovementType("entrada")
    setMovementQuantity("")
    setMovementReason("")
    setIsMovementOpen(true)
  }

  const handleSubmit = async () => {
    if (!name || !unit || !currentStock || !minStock || !unitCost) {
      alert("Por favor completa todos los campos")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const supplyData = {
        name,
        unit,
        current_stock: Number(currentStock),
        min_stock: Number(minStock),
        unit_cost: Number(unitCost),
      }

      if (editingSupply) {
        const { error } = await supabase.from("supplies").update(supplyData).eq("id", editingSupply.id)
        if (error) throw error
        alert("Insumo actualizado exitosamente")
      } else {
        const { error } = await supabase.from("supplies").insert(supplyData)
        if (error) throw error
        alert("Insumo creado exitosamente")
      }

      resetForm()
      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al guardar insumo:", error)
      alert("Error al guardar el insumo")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleMovement = async () => {
    if (!selectedSupply || !movementQuantity || !movementReason) {
      alert("Por favor completa todos los campos")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const quantity = Number(movementQuantity)
      let newStock = Number(selectedSupply.current_stock)

      if (movementType === "entrada") {
        newStock += quantity
      } else if (movementType === "salida") {
        newStock -= quantity
      } else {
        newStock = quantity
      }

      // Actualizar stock
      const { error: updateError } = await supabase
        .from("supplies")
        .update({ current_stock: newStock })
        .eq("id", selectedSupply.id)

      if (updateError) throw updateError

      // Registrar movimiento
      const { error: movementError } = await supabase.from("inventory_movements").insert({
        supply_id: selectedSupply.id,
        user_id: userId,
        type: movementType,
        quantity: quantity,
        previous_stock: selectedSupply.current_stock,
        new_stock: newStock,
        reason: movementReason,
      })

      if (movementError) throw movementError

      alert("Movimiento registrado exitosamente")
      setIsMovementOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al registrar movimiento:", error)
      alert("Error al registrar el movimiento")
    } finally {
      setIsProcessing(false)
    }
  }

  const lowStockSupplies = supplies.filter((s) => s.current_stock <= s.min_stock)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        {lowStockSupplies.length > 0 && (
          <Badge variant="destructive" className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            {lowStockSupplies.length} insumo(s) con stock bajo
          </Badge>
        )}
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="ml-auto">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Insumo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingSupply ? "Editar Insumo" : "Nuevo Insumo"}</DialogTitle>
              <DialogDescription>Completa la información del insumo</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Unidad de medida</Label>
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ml">Mililitros (ml)</SelectItem>
                    <SelectItem value="g">Gramos (g)</SelectItem>
                    <SelectItem value="unidades">Unidades</SelectItem>
                    <SelectItem value="kg">Kilogramos (kg)</SelectItem>
                    <SelectItem value="l">Litros (l)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Stock actual</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={currentStock}
                    onChange={(e) => setCurrentStock(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Stock mínimo</Label>
                  <Input type="number" step="0.01" value={minStock} onChange={(e) => setMinStock(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Costo unitario</Label>
                <Input type="number" step="0.01" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
              </div>
              <Button onClick={handleSubmit} className="w-full" disabled={isProcessing}>
                {isProcessing ? "Guardando..." : editingSupply ? "Actualizar" : "Crear"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isMovementOpen} onOpenChange={setIsMovementOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar Movimiento</DialogTitle>
            <DialogDescription>Insumo: {selectedSupply?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de movimiento</Label>
              <Select value={movementType} onValueChange={(v) => setMovementType(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entrada">Entrada</SelectItem>
                  <SelectItem value="salida">Salida</SelectItem>
                  <SelectItem value="ajuste">Ajuste</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>
                {movementType === "ajuste" ? "Nuevo stock" : "Cantidad"} ({selectedSupply?.unit})
              </Label>
              <Input
                type="number"
                step="0.01"
                value={movementQuantity}
                onChange={(e) => setMovementQuantity(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Motivo</Label>
              <Input
                value={movementReason}
                onChange={(e) => setMovementReason(e.target.value)}
                placeholder="Ej: Compra de mercancía"
              />
            </div>
            <Button onClick={handleMovement} className="w-full" disabled={isProcessing}>
              {isProcessing ? "Registrando..." : "Registrar Movimiento"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {supplies.map((supply) => {
          const isLowStock = supply.current_stock <= supply.min_stock
          const stockPercentage = (supply.current_stock / supply.min_stock) * 100

          return (
            <Card key={supply.id} className={isLowStock ? "border-red-500" : ""}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{supply.name}</CardTitle>
                  {isLowStock && (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Bajo
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Stock actual:</span>
                    <span className="font-semibold">
                      {supply.current_stock} {supply.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Stock mínimo:</span>
                    <span>
                      {supply.min_stock} {supply.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Costo unitario:</span>
                    <span>${supply.unit_cost.toFixed(2)}</span>
                  </div>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      stockPercentage > 50 ? "bg-green-500" : stockPercentage > 25 ? "bg-yellow-500" : "bg-red-500"
                    }`}
                    style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => openEditDialog(supply)}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Editar
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => openMovementDialog(supply)}>
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Movimiento
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
