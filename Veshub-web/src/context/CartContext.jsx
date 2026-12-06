import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSession } from "../services/auth";

const CartContext = createContext(null);
const KEY = "veshub_cart";

function load() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  // Isi keranjang tersimpan di browser (hilang saat browser ditutup / logout)
  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    const reset = () => setItems([]);
    window.addEventListener("veshub-cart-reset", reset);
    return () => window.removeEventListener("veshub-cart-reset", reset);
  }, []);

  const value = useMemo(() => {
    // dibaca saat dipanggil (bukan disimpan) agar ikut berubah setelah login/logout
    const isMember = () => getSession()?.user?.role === "member";
    const unit = (it) => (isMember() ? Math.round(it.price * (1 - it.discountPercent / 100)) : it.price);

    return {
      items,
      isMember,
      unit,
      count: items.length, // Figma: badge = jumlah baris produk, bukan total kuantitas
      totals: () => ({
        subtotal: items.reduce((n, it) => n + it.price * it.quantity, 0),
        total: items.reduce((n, it) => n + unit(it) * it.quantity, 0),
      }),
      add: (item) =>
        setItems((cur) => {
          const key = `${item.productId}-${item.sizeId || 0}`;
          const found = cur.find((c) => c.key === key);
          if (found) {
            return cur.map((c) =>
              c.key === key ? { ...c, quantity: Math.min(item.maxStock, c.quantity + item.quantity), maxStock: item.maxStock } : c
            );
          }
          return [...cur, { ...item, key, quantity: Math.min(item.maxStock, item.quantity) }];
        }),
      setQty: (key, qty) =>
        setItems((cur) =>
          cur.map((c) => (c.key === key ? { ...c, quantity: Math.max(1, Math.min(c.maxStock, qty)) } : c))
        ),
      remove: (key) => setItems((cur) => cur.filter((c) => c.key !== key)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}