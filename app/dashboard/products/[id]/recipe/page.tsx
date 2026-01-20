import { redirect } from "next/navigation"
import { RecipeManager } from "@/components/products/recipe-manager"
import { appState } from "@/lib/mock-data"

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const product = appState.products.find((p) => p.id === id)

  if (!product) redirect("/dashboard/products")

  // Por ahora no hay recetas en los datos mock, pero se puede agregar más adelante
  const recipe: any[] = []
  const supplies = appState.supplies

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Receta: {product.name}</h1>
        <p className="text-slate-600 mt-1">Define los insumos necesarios para preparar este producto</p>
      </div>

      <RecipeManager product={product} recipe={recipe || []} supplies={supplies || []} />
    </div>
  )
}
