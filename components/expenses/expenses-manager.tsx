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
import { Plus, TrendingDown, Calendar, DollarSign } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Expense {
  id: string
  amount: number
  description: string
  payment_method: string
  created_at: string
  expense_categories: { name: string } | null
  profiles: { full_name: string } | null
}

interface Category {
  id: string
  name: string
}

interface ExpensesManagerProps {
  expenses: Expense[]
  categories: Category[]
  activeCashRegister: any
  userId: string
}

export function ExpensesManager({ expenses, categories, activeCashRegister, userId }: ExpensesManagerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [categoryId, setCategoryId] = useState("")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("efectivo")
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  const resetForm = () => {
    setCategoryId("")
    setAmount("")
    setDescription("")
    setPaymentMethod("efectivo")
  }

  const handleSubmit = async () => {
    if (!categoryId || !amount || !description) {
      alert("Por favor completa todos los campos")
      return
    }

    setIsProcessing(true)
    const supabase = createClient()

    try {
      const expenseData = {
        category_id: categoryId,
        user_id: userId,
        cash_register_id: activeCashRegister?.id || null,
        amount: Number(amount),
        description,
        payment_method: paymentMethod,
      }

      const { error } = await supabase.from("expenses").insert(expenseData)

      if (error) throw error

      alert("Egreso registrado exitosamente")
      resetForm()
      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error al registrar egreso:", error)
      alert("Error al registrar el egreso")
    } finally {
      setIsProcessing(false)
    }
  }

  const totalExpenses = expenses.reduce((acc, exp) => acc + Number(exp.amount), 0)

  const expensesByCategory = categories.map((cat) => {
    const categoryExpenses = expenses.filter((exp) => exp.expense_categories?.name === cat.name)
    const total = categoryExpenses.reduce((acc, exp) => acc + Number(exp.amount), 0)
    return {
      category: cat.name,
      total,
      count: categoryExpenses.length,
    }
  })

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Egresos</CardTitle>
            <DollarSign className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-slate-500 mt-1">Últimos 50 registros</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Cantidad de Egresos</CardTitle>
            <TrendingDown className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{expenses.length}</div>
            <p className="text-xs text-slate-500 mt-1">Registros totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Estado de Caja</CardTitle>
            <Calendar className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-slate-900">
              {activeCashRegister ? "Caja Abierta" : "Caja Cerrada"}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {activeCashRegister ? "Puede registrar egresos" : "Abra una caja primero"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Registro de Egresos</CardTitle>
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm}>
                    <Plus className="w-4 h-4 mr-2" />
                    Nuevo Egreso
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Registrar Egreso</DialogTitle>
                    <DialogDescription>Completa la información del gasto</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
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
                      <Label>Monto *</Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Descripción *</Label>
                      <Input
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Ej: Compra de insumos"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Método de pago *</Label>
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
                    <Button onClick={handleSubmit} className="w-full" disabled={isProcessing}>
                      {isProcessing ? "Registrando..." : "Registrar Egreso"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {expenses.length === 0 ? (
                  <p className="text-center text-slate-500 py-8">No hay egresos registrados</p>
                ) : (
                  expenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{expense.description}</p>
                          <Badge variant="outline" className="text-xs">
                            {expense.expense_categories?.name}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-600">
                          <span>{new Date(expense.created_at).toLocaleDateString("es-MX")}</span>
                          <span>•</span>
                          <span>{expense.profiles?.full_name}</span>
                          <span>•</span>
                          <Badge variant="secondary" className="text-xs">
                            {expense.payment_method}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-red-600">${Number(expense.amount).toFixed(2)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Egresos por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expensesByCategory
                .filter((item) => item.total > 0)
                .sort((a, b) => b.total - a.total)
                .map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{item.category}</span>
                      <span className="text-red-600 font-bold">${item.total.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-red-500 h-2 rounded-full"
                        style={{
                          width: `${(item.total / totalExpenses) * 100}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-slate-500">{item.count} registro(s)</p>
                  </div>
                ))}
              {expensesByCategory.every((item) => item.total === 0) && (
                <p className="text-center text-slate-500 py-8">No hay datos para mostrar</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
