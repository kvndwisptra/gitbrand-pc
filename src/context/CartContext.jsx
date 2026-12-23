"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "@/context/AuthContext";

import { getProductsByIds } from "@/services/productService";

const CartContext = createContext(null);

const GUEST_CART_KEY = "gitbrand-cart-guest";

// Generate storage key untuk setiap pengguna

function getCartKey(userId) {
  return userId
    ? `gitbrand-cart-user-${userId}`
    : GUEST_CART_KEY;
}

// Membaca Local Storage

function readCart(storageKey) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) || "[]"
    );

    if (!Array.isArray(saved)) {
      return [];
    }

    const uniqueItems = new Map();

    saved.forEach((item) => {
      if (
        typeof item?.id === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      ) {
        uniqueItems.set(item.id, {
          id: item.id,
          quantity: Math.min(item.quantity, 999),
        });
      }
    });

    return Array.from(uniqueItems.values());
  } catch {
    return [];
  }
}

// Menyimpan data keranjang

function writeCart(storageKey, items) {
  const payload = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
  }));

  localStorage.setItem(
    storageKey,
    JSON.stringify(payload)
  );
}

// Menggabungkan keranjang tamu dan pengguna

function mergeCarts(userCart, guestCart) {
  const merged = new Map();

  userCart.forEach((item) => {
    merged.set(item.id, {
      id: item.id,
      quantity: item.quantity,
    });
  });

  guestCart.forEach((item) => {
    const existing = merged.get(item.id);

    merged.set(item.id, {
      id: item.id,
      quantity: Math.min(
        (existing?.quantity || 0) + item.quantity,
        999
      ),
    });
  });

  return Array.from(merged.values());
}

// Provider berdasarkan identitas pengguna

function UserCartProvider({
  children,
  userId,
  authLoading,
}) {
  const storageKey = getCartKey(userId);

  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const requestVersion = useRef(0);

  const itemsRef = useRef([]);

  // Save cart

  const saveCart = useCallback(
    (nextItems) => {
      if (authLoading) return false;

      try {
        requestVersion.current += 1;

        writeCart(storageKey, nextItems);

        itemsRef.current = nextItems;

        setItems(nextItems);
        setError("");

        return true;
      } catch {
        setError(
          "Keranjang tidak dapat disimpan."
        );

        return false;
      }
    },
    [storageKey, authLoading]
  );

  // Load cart berdasarkan akun aktif

  const refreshCart = useCallback(async () => {
    if (authLoading) return;

    const version = ++requestVersion.current;

    try {
      const savedCart = readCart(storageKey);

      let cartData = savedCart;

      // Keranjang tamu hanya digabungkan
      // ketika pengguna sudah login.

      if (userId) {
        const guestCart = readCart(
          GUEST_CART_KEY
        );

        if (guestCart.length > 0) {
          cartData = mergeCarts(
            savedCart,
            guestCart
          );

          writeCart(storageKey, cartData);

          localStorage.removeItem(
            GUEST_CART_KEY
          );
        }
      }

      // Keranjang kosong

      if (cartData.length === 0) {
        if (version !== requestVersion.current) {
          return;
        }

        itemsRef.current = [];

        setItems([]);
        setError("");

        return;
      }

      // Mengambil harga dan stok terbaru
      // langsung dari Supabase

      const products = await getProductsByIds(
        cartData.map((item) => item.id)
      );

      if (version !== requestVersion.current) {
        return;
      }

      const updatedItems = cartData
        .map((item) => {
          const product = products.find(
            (product) => product.id === item.id
          );

          if (!product || product.stock <= 0) {
            return null;
          }

          return {
            ...product,
            quantity: Math.min(
              item.quantity,
              product.stock,
              999
            ),
          };
        })
        .filter(Boolean);

      const hasChanges = cartData.some(
        (item) => {
          const current = updatedItems.find(
            (product) => product.id === item.id
          );

          return (
            !current ||
            current.quantity !== item.quantity
          );
        }
      );

      itemsRef.current = updatedItems;

      setItems(updatedItems);

      if (hasChanges) {
        writeCart(storageKey, updatedItems);

        setError(
          "Keranjang disesuaikan dengan stok terbaru."
        );
      } else {
        setError("");
      }
    } catch {
      if (version === requestVersion.current) {
        setError(
          "Gagal memuat data keranjang."
        );
      }
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, [storageKey, userId, authLoading]);

  // Sinkronisasi keranjang

  useEffect(() => {
    if (authLoading) return;

    const timer = setTimeout(() => {
      refreshCart();
    }, 0);

    function syncCart(event) {
      if (
        event.key === storageKey ||
        event.key === null
      ) {
        refreshCart();
      }
    }

    window.addEventListener(
      "storage",
      syncCart
    );

    return () => {
      clearTimeout(timer);

      requestVersion.current += 1;

      window.removeEventListener(
        "storage",
        syncCart
      );
    };
  }, [refreshCart, storageKey, authLoading]);

  // Tambah produk

  function addToCart(product, quantity = 1) {
    if (
      loading ||
      authLoading ||
      !product ||
      product.stock <= 0
    ) {
      return false;
    }

    const currentItems = itemsRef.current;

    const existing = currentItems.find(
      (item) => item.id === product.id
    );

    const newQuantity =
      (existing?.quantity || 0) + quantity;

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      newQuantity > Math.min(product.stock, 999)
    ) {
      return false;
    }

    const updatedItems = existing
      ? currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: newQuantity,
              }
            : item
        )
      : [
          ...currentItems,
          {
            ...product,
            quantity,
          },
        ];

    return saveCart(updatedItems);
  }

  // Update jumlah produk

  function updateQuantity(id, quantity) {
    if (loading || authLoading) return;

    const currentItems = itemsRef.current;

    const product = currentItems.find(
      (item) => item.id === id
    );

    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > Math.min(product.stock, 999)
    ) {
      return;
    }

    const updatedItems = currentItems.map(
      (item) =>
        item.id === id
          ? {
              ...item,
              quantity,
            }
          : item
    );

    saveCart(updatedItems);
  }

  // Hapus satu produk

  function removeItem(id) {
    if (loading || authLoading) return;

    const updatedItems =
      itemsRef.current.filter(
        (item) => item.id !== id
      );

    saveCart(updatedItems);
  }

  // Kosongkan keranjang akun aktif

  function clearCart() {
    if (authLoading) return;

    saveCart([]);
  }

  // Total jumlah barang

  const cartCount = items.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  // Subtotal sebelum diskon

  const subtotal = items.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  // Total setelah diskon

  const total = items.reduce(
    (total, item) =>
      total + item.sale_price * item.quantity,
    0
  );

  const discount = subtotal - total;

  return (
    <CartContext.Provider
      value={{
        items,
        loading: loading || authLoading,
        error,
        cartCount,
        subtotal,
        total,
        discount,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Reset state ketika akun berubah

export function CartProvider({ children }) {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const userId = user?.id || null;

  const providerKey = authLoading
    ? "loading"
    : userId || "guest";

  return (
    <UserCartProvider
      key={providerKey}
      userId={userId}
      authLoading={authLoading}
    >
      {children}
    </UserCartProvider>
  );
}

// Custom Hook

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart harus digunakan di dalam CartProvider."
    );
  }

  return context;
}