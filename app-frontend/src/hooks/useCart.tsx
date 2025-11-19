/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ProductDto } from '../api/v1/models';

export interface CartItem {
  productId: string;
  productName: string;
  productSku: string;
  unitPrice: number;
  quantity: number;
  discountAmount: number;
}

interface ProductLite {
  id: string;
  name: string;
  sku: string;
  price: number;
}
interface CartContextType {
  items: CartItem[];
  addItem: (product: ProductLite, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateDiscount: (productId: string, discount: number) => void;
  clearCart: (restoreStock?: boolean) => void;
  totalItems: number;
  subtotal: number;
  totalDiscount: number;
  tax: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const TAX_RATE = 0.1; // 10% tax rate

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const queryClient = useQueryClient();

  const updateProductStockInCache = (productId: string, quantityChange: number) => {
    // Update ALL queries that might contain products (products list + all search queries)
    // Use predicate to match any query starting with 'products'
    queryClient.setQueriesData<ProductDto[]>(
      {
        predicate: (query) => Array.isArray(query.queryKey) && query.queryKey[0] === 'products',
      },
      (oldData) => {
        if (!oldData) return oldData;
        return oldData.map((product) =>
          product.id === productId &&
          product.stockQuantity !== null &&
          product.stockQuantity !== undefined
            ? { ...product, stockQuantity: product.stockQuantity - quantityChange }
            : product
        );
      }
    );
  };

  const addItem = (product: ProductLite, quantity = 1) => {
    // Update stock in cache BEFORE state update
    updateProductStockInCache(product.id, quantity);

    setItems((prev) => {
      const existingItem = prev.find((item) => item.productId === product.id);

      if (existingItem) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          productSku: product.sku,
          unitPrice: product.price,
          quantity,
          discountAmount: 0,
        },
      ];
    });
  };

  const removeItem = (productId: string) => {
    // Find item BEFORE removing it to get its quantity
    const item = items.find((i) => i.productId === productId);
    if (item) {
      // Restore stock when removing item
      updateProductStockInCache(productId, -item.quantity);
    }

    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productId);
      return;
    }

    // Find current item to calculate difference
    const item = items.find((i) => i.productId === productId);
    if (item) {
      const quantityDiff = newQuantity - item.quantity;
      // Update stock based on quantity difference
      updateProductStockInCache(productId, quantityDiff);
    }

    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: newQuantity } : i))
    );
  };

  const updateDiscount = (productId: string, discount: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, discountAmount: discount } : item
      )
    );
  };

  const clearCart = (restoreStock = true) => {
    if (restoreStock) {
      // Restore stock for all items when clearing cart (e.g., user cancelled)
      items.forEach((item) => {
        updateProductStockInCache(item.productId, -item.quantity);
      });
    }
    // If restoreStock is false, the stock was already deducted on the server (sale completed)
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalDiscount = items.reduce((sum, item) => sum + item.discountAmount, 0);
  const tax = (subtotal - totalDiscount) * TAX_RATE;
  const total = subtotal - totalDiscount + tax;

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        updateDiscount,
        clearCart,
        totalItems,
        subtotal,
        totalDiscount,
        tax,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}

// Named re-export to keep only component + hook exports (no extraneous objects)
export { CartContext };
