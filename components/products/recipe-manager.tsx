"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Supply {
  id: string
  name: string
  unit: string
  current_stock: number
}

interface RecipeItem {
  id: string
  supply_id: string
  quantity: number
  supplies: Supply
}

interface RecipeManagerProps {
  product: any
  recipe: RecipeItem[]
  supplies: Supply[]
}

export function RecipeManager({ product, recipe, supplies }: RecipeManagerProps) {
  const [selectedSupplyId, setSelectedSupplyId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  const handleAddIngredient = async () => {
    if (!selectedSupplyId || !quantity || Number(quantity) <= 0) {
      alert("Por favor selecciona un insumo y una cantidad válida")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("recipes").insert({
        product_id: product.id,
        supply_id: selectedSupplyId,
        quantity: Number(quantity),
      })

      if (error) throw error

      alert("Ingrediente agregado exitosamente")
      setSelectedSupplyId("")
      setQuantity("")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al agregar ingrediente:", error)
      alert("Error al agregar el ingrediente")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRemoveIngredient = async (recipeId: string) => {
    if (!confirm("¿Eliminar este ingrediente de la receta?")) return

    const supabase = createClient()
    try {
      const { error } = await supabase.from("recipes").delete().eq("id", recipeId)
      if (error) throw error
      alert("Ingrediente eliminado")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al eliminar ingrediente:", error)
      alert("Error al eliminar el ingrediente")
    }
  }

  const availableSupplies = supplies.filter((s) => !recipe.some((r) => r.supply_id === s.id))

  const totalCost = recipe.reduce((acc, item) => {
    // Necesitaríamos el costo unitario del insumo para calcularlo correctamente
    return acc + 0
  }, 0)

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={() => router.push("/dashboard/products")}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Volver a Productos
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Ingredientes Actuales</CardTitle>
          </CardHeader>
          <CardContent>
            {recipe.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No hay ingredientes en la receta</p>
            ) : (
              <div className="space-y-2">
                {recipe.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{item.supplies.name}</p>
                      <p className="text-sm text-slate-600">
                        {item.quantity} {item.supplies.unit}
                      </p>
                    </div>
                    <Button size="sm" variant="destructive" onClick={() => handleRemoveIngredient(item.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Agregar Ingrediente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Insumo</Label>
              <Select value={selectedSupplyId} onValueChange={setSelectedSupplyId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un insumo" />
                </SelectTrigger>
                <SelectContent>
                  {availableSupplies.map((supply) => (
                    <SelectItem key={supply.id} value={supply.id}>
                      {supply.name} ({supply.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Cantidad</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <Button onClick={handleAddIngredient} className="w-full" disabled={isProcessing}>
              <Plus className="w-4 h-4 mr-2" />
              {isProcessing ? "Agregando..." : "Agregar Ingrediente"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
