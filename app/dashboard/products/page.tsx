import { ProductsManager } from "@/components/products/products-manager"
import { appState, mockUserId } from "@/lib/mock-data"

export default async function ProductsPage() {
  const products = appState.products
  const categories = appState.categories

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Productos</h1>
        <p className="text-slate-600 mt-1">Gestiona el catálogo de productos del bar</p>
      </div>

      <ProductsManager products={products || []} categories={categories || []} userId={mockUserId} />
    </div>
  )
}
