import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import type { CartItem } from '../types/order';
import { AuthContext } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  selectedSubtotal: number;
  totalItems: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (payload: {
    product_id: number;
    variant_id?: number | null;
    size: string;
    color: string;
    quantity: number;
  }) => Promise<void>;
  updateItem: (id: number, payload: { quantity?: number; is_selected?: boolean }) => Promise<void>;
  selectAll: (selected: boolean) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useContext(AuthContext);
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedSubtotal, setSelectedSubtotal] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!auth?.isAuthenticated) {
      setItems([]);
      setSelectedSubtotal(0);
      setTotalItems(0);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/cart');
      setItems(data.data.items || []);
      setSelectedSubtotal(Number(data.data.selected_subtotal || 0));
      setTotalItems(Number(data.data.total_items || 0));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [auth?.isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (payload: {
    product_id: number;
    variant_id?: number | null;
    size: string;
    color: string;
    quantity: number;
  }) => {
    await api.post('/cart/items', payload);
    await refreshCart();
  };

  const updateItem = async (
    id: number,
    payload: { quantity?: number; is_selected?: boolean }
  ) => {
    await api.put(`/cart/items/${id}`, payload);
    await refreshCart();
  };

  const selectAll = async (selected: boolean) => {
    await api.put('/cart/select-all', { selected });
    await refreshCart();
  };

  const removeItem = async (id: number) => {
    await api.delete(`/cart/items/${id}`);
    await refreshCart();
  };

  return (
    <CartContext.Provider
      value={{
        items,
        selectedSubtotal,
        totalItems,
        loading,
        refreshCart,
        addToCart,
        updateItem,
        selectAll,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
