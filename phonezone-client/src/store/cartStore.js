import { create } from 'zustand'

export const useCartStore = create((set, get) => ({
  items: [],
  itemCount: 0,

  setItems: (items) => set({ items, itemCount: items.reduce((s, i) => s + i.quantity, 0) }),

  addItem: (item) => {
    const items = get().items
    const existing = items.find(i => i.cartID === item.cartID || i.productID === item.productID)
    const newItems = existing
      ? items.map(i => i.productID === item.productID ? { ...i, quantity: item.quantity } : i)
      : [...items, item]
    set({ items: newItems, itemCount: newItems.reduce((s, i) => s + i.quantity, 0) })
  },

  removeItem: (cartId) => {
    const items = get().items.filter(i => i.cartID !== cartId)
    set({ items, itemCount: items.reduce((s, i) => s + i.quantity, 0) })
  },

  clearItems: () => set({ items: [], itemCount: 0 })
}))
