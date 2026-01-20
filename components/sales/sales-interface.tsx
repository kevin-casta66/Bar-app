"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Trash2, Plus, Minus, Search } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter, useSearchParams } from "next/navigation"

interface Product {
  id: string
  name: string
  price: number
  categories: { name: string } | null
}

interface Category {
  id: string
  name: string
}

interface CartItem {
  product: Product
  quantity: number
}

interface SalesInterfaceProps {
  products: Product[]
  categories: Category[]
  cashRegister: any
  userId: string
}

export function SalesInterface({ products, categories, cashRegister, userId }: SalesInterfaceProps) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<string>("efectivo")
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string>("none")
  const [tables, setTables] = useState<any[]>([])
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const loadTables = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from("tables")
        .select("*")
        .in("status", ["disponible", "pendiente_pago"])
        .order("table_number", { ascending: true })

      setTables(data || [])
    }

    loadTables()

    // Si viene tableId en la URL, seleccionarla
    const tableId = searchParams.get("table")
    if (tableId) {
      setSelectedTable(tableId)
    }
  }, [searchParams])

  if (!cashRegister) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-lg text-slate-600 mb-4">No hay una caja abierta</p>
          <p className="text-sm text-slate-500">Debes abrir una caja antes de realizar ventas</p>
          <Button className="mt-4" onClick={() => router.push("/dashboard/cash-register")}>
            Ir a Caja
          </Button>
        </CardContent>
      </Card>
    )
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.categories?.name === selectedCategory
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.product.id === product.id)
    if (existingItem) {
      setCart(cart.map((item) => (item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)))
    } else {
      setCart([...cart, { product, quantity: 1 }])
    }
  }

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, change: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.product.id === productId) {
            const newQuantity = item.quantity + change
            return { ...item, quantity: newQuantity }
          }
          return item
        })
        .filter((item) => item.quantity > 0),
    )
  }

  const total = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0)

  const handleCompleteSale = async () => {
    if (cart.length === 0) return

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const saleData: any = {
        cash_register_id: cashRegister.id,
        user_id: userId,
        total: total,
        payment_method: paymentMethod,
      }

      if (selectedTable !== "none") {
        saleData.table_id = selectedTable
      }

      const { data: sale, error: saleError } = await supabase.from("sales").insert(saleData).select().single()

      if (saleError) throw saleError

      // Crear los items de la venta
      const saleItems = cart.map((item) => ({
        sale_id: sale.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
        subtotal: item.product.price * item.quantity,
      }))

      const { error: itemsError } = await supabase.from("sale_items").insert(saleItems)

      if (itemsError) throw itemsError

      // Descontar insumos si el producto tiene receta
      for (const item of cart) {
        const { data: recipe } = await supabase
          .from("recipes")
          .select("*, supplies(*)")
          .eq("product_id", item.product.id)

        if (recipe && recipe.length > 0) {
          for (const ingredient of recipe) {
            const newStock = Number(ingredient.supplies.current_stock) - Number(ingredient.quantity) * item.quantity

            await supabase.from("supplies").update({ current_stock: newStock }).eq("id", ingredient.supply_id)

            await supabase.from("inventory_movements").insert({
              supply_id: ingredient.supply_id,
              user_id: userId,
              type: "salida",
              quantity: Number(ingredient.quantity) * item.quantity,
              previous_stock: ingredient.supplies.current_stock,
              new_stock: newStock,
              reason: `Venta de ${item.product.name}`,
            })
          }
        }
      }

      // Limpiar carrito
      setCart([])
      setSelectedTable("none")
      alert("Venta completada exitosamente")
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al procesar venta:", error)
      alert("Error al procesar la venta")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      {/* Panel de productos */}
      <div className="lg:col-span-2 space-y-4">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Buscar productos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="p-3 sm:p-4 bg-white border-2 border-slate-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left"
                >
                  <p className="font-semibold text-sm sm:text-base text-slate-900 line-clamp-2">{product.name}</p>
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {product.categories?.name || "Sin categoría"}
                  </Badge>
                  <p className="text-base sm:text-lg font-bold text-blue-600 mt-2">${product.price.toFixed(2)}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Carrito de compras */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <ShoppingCart className="w-5 h-5" />
              Carrito ({cart.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {cart.length === 0 ? (
              <p className="text-center text-slate-500 py-8 text-sm sm:text-base">El carrito está vacío</p>
            ) : (
              <>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{item.product.name}</p>
                        <p className="text-xs text-slate-600">${item.product.price.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.product.id, -1)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.product.id, 1)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-red-600"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Asignar a Mesa (Opcional)</label>
                    <Select value={selectedTable} onValueChange={setSelectedTable}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sin mesa</SelectItem>
                        {tables.map((table) => (
                          <SelectItem key={table.id} value={table.id}>
                            {table.table_number} - ${Number(table.current_total).toFixed(2)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Método de pago</label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="efectivo">Efectivo</SelectItem>
                        <SelectItem value="tarjeta">Tarjeta</SelectItem>
                        <SelectItem value="transferencia">Transferencia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-between items-center text-lg sm:text-xl font-bold">
                    <span>Total:</span>
                    <span className="text-blue-600">${total.toFixed(2)}</span>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleCompleteSale}
                    disabled={isProcessing || cart.length === 0}
                  >
                    {isProcessing ? "Procesando..." : "Completar Venta"}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
