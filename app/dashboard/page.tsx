import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, ShoppingCart, TrendingUp, Package } from "lucide-react"
import { appState } from "@/lib/mock-data"

export default async function DashboardPage() {
  // Obtener estadísticas desde los datos mock
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const todaySales = appState.sales
    .filter((sale) => new Date(sale.created_at) >= today)
    .reduce((acc, sale) => acc + Number(sale.total), 0)

  const activeProducts = appState.products.filter((p) => p.is_active).length

  const lowStockSupplies = appState.supplies.filter((s) => s.current_stock <= s.min_stock).length

  const cashRegisterData = appState.cashRegisters.find((cr) => cr.status === "open")

  const stats = [
    {
      title: "Ventas del Día",
      value: `$${todaySales.toFixed(2)}`,
      icon: DollarSign,
      trend: "+12.5%",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Productos Activos",
      value: activeProducts.toString(),
      icon: Package,
      trend: "",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Insumos Bajo Stock",
      value: lowStockSupplies.toString(),
      icon: TrendingUp,
      trend: lowStockSupplies > 0 ? "¡Atención!" : "",
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Estado de Caja",
      value: cashRegisterData ? "Abierta" : "Cerrada",
      icon: ShoppingCart,
      trend: "",
      color: cashRegisterData ? "text-green-600" : "text-red-600",
      bgColor: cashRegisterData ? "bg-green-100" : "bg-red-100",
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">Resumen general del bar</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{stat.title}</CardTitle>
                <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                {stat.trend && <p className="text-xs text-slate-500 mt-1">{stat.trend}</p>}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Ventas Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-500 text-sm">Las últimas ventas aparecerán aquí</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Productos Más Vendidos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-500 text-sm">Estadísticas de productos populares</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
