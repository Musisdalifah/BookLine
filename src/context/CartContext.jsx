import React from "react";
import { createContext, useContext, useMemo, useState } from 'react';
const CartContext = createContext(null);
export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const add = (book, qty = 1) => setItems(old => {
    const found = old.find(x => x.id === book.id);
    return found ? old.map(x => x.id === book.id ? { ...x, quantity: Math.min(x.quantity + qty, book.stock ?? 99) } : x) : [...old, { ...book, quantity: qty }];
  });
  const update = (id, quantity) => setItems(old => old.map(x => x.id === id ? { ...x, quantity: Math.max(1, Math.min(Number(quantity), x.stock ?? 99)) } : x));
  const remove = id => setItems(old => old.filter(x => x.id !== id));
  const clear = () => setItems([]);
  const total = useMemo(() => items.reduce((sum, x) => sum + Number(x.price) * x.quantity, 0), [items]);
  return <CartContext.Provider value={{ items, add, update, remove, clear, total, count: items.reduce((s,x)=>s+x.quantity,0) }}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
