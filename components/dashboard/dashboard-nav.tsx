"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  TrendingDown,
  BarChart3,
  DollarSign,
  Users,
  Utensils,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface DashboardNavProps {
  userRole: string
  className?: string
  onClose?: () => void
}

export function DashboardNav({ userRole, className, onClose }: DashboardNavProps) {
  const pathname = usePathname()

  const navItems = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "cajero", "bartender", "contador"],
    },
    {
      title: "Ventas",
      href: "/dashboard/sales",
      icon: ShoppingCart,
      roles: ["admin", "cajero", "bartender"],
    },
    {
      title: "Mesas",
      href: "/dashboard/tables",
      icon: Utensils,
      roles: ["admin", "cajero", "bartender"],
    },
    {
      title: "Caja",
      href: "/dashboard/cash-register",
      icon: DollarSign,
      roles: ["admin", "cajero"],
    },
    {
      title: "Productos",
      href: "/dashboard/products",
      icon: Package,
      roles: ["admin", "cajero"],
    },
    {
      title: "Insumos",
      href: "/dashboard/supplies",
      icon: Boxes,
      roles: ["admin", "cajero"],
    },
    {
      title: "Egresos",
      href: "/dashboard/expenses",
      icon: TrendingDown,
      roles: ["admin", "cajero", "contador"],
    },
    {
      title: "Reportes",
      href: "/dashboard/reports",
      icon: BarChart3,
      roles: ["admin", "contador"],
    },
    {
      title: "Usuarios",
      href: "/dashboard/users",
      icon: Users,
      roles: ["admin"],
    },
  ]

  const filteredItems = navItems.filter((item) => item.roles.includes(userRole))

  return (
    <aside className={cn("w-64 bg-slate-900 text-white p-6 flex flex-col gap-6", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">B</div>
          <h1 className="text-xl font-bold">Bar Manager</h1>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </Button>
        )}
      </div>

      <nav className="flex-1">
        <ul className="space-y-2">
          {filteredItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                    isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white",
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.title}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
