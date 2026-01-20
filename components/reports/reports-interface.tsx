"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Calendar,
  Download,
  PieChart,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface Sale {
  id: string
  total: number
  payment_method: string
  created_at: string
  sale_items: Array<{
    quantity: number
    products: { name: string }
  }>
}

interface Expense {
  id: string
  amount: number
  created_at: string
  expense_categories: { name: string } | null
}

interface CashRegister {
  id: string
  opening_amount: number
  closing_amount: number
  expected_amount: number
  difference: number
  opened_at: string
  closed_at: string
}

interface ReportsInterfaceProps {
  sales: Sale[]
  expenses: Expense[]
  cashRegisters: CashRegister[]
}

export function ReportsInterface({ sales, expenses, cashRegisters }: ReportsInterfaceProps) {
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d">("30d")

  // Calcular métricas generales
  const totalSales = sales.reduce((acc, sale) => acc + Number(sale.total), 0)
  const totalExpenses = expenses.reduce((acc, exp) => acc + Number(exp.amount), 0)
  const netProfit = totalSales - totalExpenses

  // Ventas por método de pago
  const salesByPaymentMethod = {
    efectivo: sales.filter((s) => s.payment_method === "efectivo").reduce((acc, s) => acc + Number(s.total), 0),
    tarjeta: sales.filter((s) => s.payment_method === "tarjeta").reduce((acc, s) => acc + Number(s.total), 0),
    transferencia: sales
      .filter((s) => s.payment_method === "transferencia")
      .reduce((acc, s) => acc + Number(s.total), 0),
  }

  // Productos más vendidos
  const productSales: Record<string, { quantity: number; revenue: number }> = {}
  sales.forEach((sale) => {
    sale.sale_items?.forEach((item) => {
      const productName = item.products?.name || "Desconocido"
      if (!productSales[productName]) {
        productSales[productName] = { quantity: 0, revenue: 0 }
      }
      productSales[productName].quantity += item.quantity
    })
  })

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1].quantity - a[1].quantity)
    .slice(0, 10)

  // Ventas por día
  const salesByDay: Record<string, number> = {}
  sales.forEach((sale) => {
    const date = new Date(sale.created_at).toLocaleDateString("es-MX")
    salesByDay[date] = (salesByDay[date] || 0) + Number(sale.total)
  })

  const dailySalesData = Object.entries(salesByDay)
    .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
    .slice(-7)

  // Egresos por categoría
  const expensesByCategory: Record<string, number> = {}
  expenses.forEach((exp) => {
    const category = exp.expense_categories?.name || "Sin categoría"
    expensesByCategory[category] = (expensesByCategory[category] || 0) + Number(exp.amount)
  })

  // Análisis de cajas
  const avgDifference =
    cashRegisters.length > 0
      ? cashRegisters.reduce((acc, cr) => acc + Number(cr.difference), 0) / cashRegisters.length
      : 0

  const totalCashRegisterDifference = cashRegisters.reduce((acc, cr) => acc + Number(cr.difference), 0)

  const handleExportReport = () => {
    // Crear datos del reporte
    const reportData = {
      periodo: "Últimos 30 días",
      fecha_generacion: new Date().toLocaleString("es-MX"),
      resumen: {
        ventas_totales: totalSales,
        egresos_totales: totalExpenses,
        utilidad_neta: netProfit,
      },
      ventas_por_metodo: salesByPaymentMethod,
      productos_mas_vendidos: topProducts,
      egresos_por_categoria: expensesByCategory,
    }

    // Convertir a JSON y descargar
    const dataStr = JSON.stringify(reportData, null, 2)
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr)
    const exportFileDefaultName = `reporte-${new Date().toISOString().split("T")[0]}.json`

    const linkElement = document.createElement("a")
    linkElement.setAttribute("href", dataUri)
    linkElement.setAttribute("download", exportFileDefaultName)
    linkElement.click()

    alert("Reporte exportado exitosamente")
  }

  return (
    <div className="space-y-6">
      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Ventas Totales</CardTitle>
            <DollarSign className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">{sales.length} transacciones</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Egresos Totales</CardTitle>
            <TrendingDown className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">{expenses.length} registros</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Utilidad Neta</CardTitle>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? "text-blue-600" : "text-red-600"}`}>
              ${netProfit.toFixed(2)}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {netProfit >= 0 ? "Ganancia" : "Pérdida"} ({((netProfit / totalSales) * 100).toFixed(1)}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Ticket Promedio</CardTitle>
            <ShoppingCart className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              ${sales.length > 0 ? (totalSales / sales.length).toFixed(2) : "0.00"}
            </div>
            <p className="text-xs text-slate-500 mt-1">Por transacción</p>
          </CardContent>
        </Card>
      </div>

      {/* Botón de exportar */}
      <div className="flex justify-end">
        <Button onClick={handleExportReport} variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exportar Reporte
        </Button>
      </div>

      {/* Tabs de reportes */}
      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sales">Ventas</TabsTrigger>
          <TabsTrigger value="expenses">Egresos</TabsTrigger>
          <TabsTrigger value="products">Productos</TabsTrigger>
          <TabsTrigger value="cash">Cajas</TabsTrigger>
        </TabsList>

        {/* Reporte de Ventas */}
        <TabsContent value="sales" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Ventas por Día (Últimos 7 días)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dailySalesData.map(([date, amount]) => {
                    const maxAmount = Math.max(...dailySalesData.map(([, a]) => a))
                    const percentage = (amount / maxAmount) * 100
                    return (
                      <div key={date} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">{date}</span>
                          <span className="font-semibold">${amount.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Ventas por Método de Pago
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(salesByPaymentMethod).map(([method, amount]) => {
                    const percentage = (amount / totalSales) * 100
                    return (
                      <div key={method} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600 capitalize">{method}</span>
                          <span className="font-semibold">${amount.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500">{percentage.toFixed(1)}% del total</p>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reporte de Egresos */}
        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Egresos por Categoría</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(expensesByCategory)
                  .sort((a, b) => b[1] - a[1])
                  .map(([category, amount]) => {
                    const percentage = (amount / totalExpenses) * 100
                    return (
                      <div key={category} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">{category}</span>
                          <span className="font-semibold text-red-600">${amount.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-red-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500">{percentage.toFixed(1)}% del total</p>
                      </div>
                    )
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reporte de Productos */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Productos Más Vendidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {topProducts.map(([productName, data], index) => {
                  const maxQuantity = topProducts[0][1].quantity
                  const percentage = (data.quantity / maxQuantity) * 100
                  return (
                    <div key={productName} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Badge className="w-8 h-8 flex items-center justify-center">{index + 1}</Badge>
                      <div className="flex-1">
                        <p className="font-medium">{productName}</p>
                        <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-blue-600">{data.quantity}</p>
                        <p className="text-xs text-slate-500">unidades</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reporte de Cajas */}
        <TabsContent value="cash" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Total Turnos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{cashRegisters.length}</div>
                <p className="text-xs text-slate-500 mt-1">Cajas cerradas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Diferencia Promedio</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${avgDifference >= 0 ? "text-green-600" : "text-red-600"}`}>
                  ${avgDifference.toFixed(2)}
                </div>
                <p className="text-xs text-slate-500 mt-1">Por turno</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Diferencia Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`text-2xl font-bold ${totalCashRegisterDifference >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  ${totalCashRegisterDifference.toFixed(2)}
                </div>
                <p className="text-xs text-slate-500 mt-1">Acumulada</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Historial de Cajas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {cashRegisters.map((register) => (
                  <div key={register.id} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        <span className="text-sm font-medium">
                          {new Date(register.opened_at).toLocaleDateString("es-MX")}
                        </span>
                      </div>
                      <Badge
                        variant={
                          Number(register.difference) === 0
                            ? "default"
                            : Number(register.difference) > 0
                              ? "default"
                              : "destructive"
                        }
                      >
                        Diferencia: ${Number(register.difference).toFixed(2)}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-slate-600">Apertura</p>
                        <p className="font-semibold">${Number(register.opening_amount).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Esperado</p>
                        <p className="font-semibold">${Number(register.expected_amount).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-slate-600">Real</p>
                        <p className="font-semibold">${Number(register.closing_amount).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
