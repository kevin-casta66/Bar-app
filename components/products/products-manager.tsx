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
import { Plus, Edit, Trash2, ChefHat } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Switch } from "@/components/ui/switch"

interface Product {
  id: string
  name: string
  price: number
  description: string | null
  is_active: boolean
  has_recipe: boolean
  categories: { id: string; name: string } | null
}

interface Category {
  id: string
  name: string
}

interface ProductsManagerProps {
  products: Product[]
  categories: Category[]
  userId: string
}

export function ProductsManager({ products, categories, userId }: ProductsManagerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [hasRecipe, setHasRecipe] = useState(false)
  const [isActive, setIsActive] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  const resetForm = () => {
    setName("")
    setPrice("")
    setDescription("")
    setCategoryId("")
    setHasRecipe(false)
    setIsActive(true)
    setEditingProduct(null)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setName(product.name)
    setPrice(product.price.toString())
    setDescription(product.description || "")
    setCategoryId(product.categories?.id || "")
    setHasRecipe(product.has_recipe)
    setIsActive(product.is_active)
    setIsOpen(true)
  }

  const handleSubmit = async () => {
    if (!name || !price || !categoryId) {
      alert("Por favor completa todos los campos obligatorios")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const productData = {
        name,
        price: Number(price),
        description: description || null,
        category_id: categoryId,
        has_recipe: hasRecipe,
        is_active: isActive,
      }

      if (editingProduct) {
        const { error } = await supabase.from("products").update(productData).eq("id", editingProduct.id)
        if (error) throw error
        alert("Producto actualizado exitosamente")
      } else {
        const { error } = await supabase.from("products").insert(productData)
        if (error) throw error
        alert("Producto creado exitosamente")
      }

      resetForm()
      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al guardar producto:", error)
      alert("Error al guardar el producto")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDelete = async (productId: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return

    const supabase = createClient()
    try {
      const { error } = await supabase.from("products").delete().eq("id", productId)
      if (error) throw error
      alert("Producto eliminado exitosamente")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al eliminar producto:", error)
      alert("Error al eliminar el producto")
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex justify-end">
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
              <DialogDescription>Completa la información del producto</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Margarita" />
              </div>
              <div className="space-y-2">
                <Label>Precio *</Label>
                <Input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Categoría *</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Tiene receta</Label>
                <Switch checked={hasRecipe} onCheckedChange={setHasRecipe} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Activo</Label>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </div>
              <Button onClick={handleSubmit} className="w-full" disabled={isProcessing}>
                {isProcessing ? "Guardando..." : editingProduct ? "Actualizar" : "Crear"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base sm:text-lg truncate">{product.name}</CardTitle>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {product.categories?.name || "Sin categoría"}
                  </Badge>
                </div>
                <Badge variant={product.is_active ? "default" : "secondary"} className="text-xs shrink-0">
                  {product.is_active ? "Activo" : "Inactivo"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {product.description && (
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">{product.description}</p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xl sm:text-2xl font-bold text-blue-600">${product.price.toFixed(2)}</span>
                {product.has_recipe && (
                  <Badge variant="outline" className="flex items-center gap-1 text-xs">
                    <ChefHat className="w-3 h-3" />
                    Con receta
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 min-w-[120px] bg-transparent"
                  onClick={() => openEditDialog(product)}
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Editar
                </Button>
                {product.has_recipe && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/dashboard/products/${product.id}/recipe`)}
                  >
                    <ChefHat className="w-3 h-3" />
                  </Button>
                )}
                <Button size="sm" variant="destructive" onClick={() => handleDelete(product.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
