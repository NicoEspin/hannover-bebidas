import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product } from "./shop-data"

type CartLine = { product: Product; quantity: number }
type CartState = {
  lines: CartLine[]
  add: (product: Product, quantity?: number) => void
  setQuantity: (id: string, quantity: number) => void
  remove: (id: string) => void
  clear: () => void
}

export const useCart = create<CartState>()(persist((set) => ({
  lines: [],
  add: (product, quantity = 1) => set((state) => {
    const found = state.lines.find((line) => line.product.id === product.id)
    return { lines: found ? state.lines.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + quantity } : line) : [...state.lines, { product, quantity }] }
  }),
  setQuantity: (id, quantity) => set((state) => ({ lines: quantity <= 0 ? state.lines.filter((line) => line.product.id !== id) : state.lines.map((line) => line.product.id === id ? { ...line, quantity } : line) })),
  remove: (id) => set((state) => ({ lines: state.lines.filter((line) => line.product.id !== id) })),
  clear: () => set({ lines: [] }),
}), { name: "hannover-demo-cart", version: 1 }))
