import type { Product } from "./shop-data"

type OrderLine = { product: Product; quantity: number }

export type OrderPreview = {
  status: "simulated"
  reference: string
  itemCount: number
  total: number
}

export async function submitDemoOrder(lines: OrderLine[]): Promise<OrderPreview> {
  const itemCount = lines.reduce((count, line) => count + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  return {
    status: "simulated",
    reference: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    itemCount,
    total,
  }
}
