import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartItem[];
  /** false when the shopper must sign in first; the piece is added by itself once they have */
  addToCart: (product: Product) => boolean;
  forgetWaiting: () => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

// The piece a shopper chose before signing in. Kept in this tab's storage because
// signing in with Google leaves the site and comes back.
const WAITING = 'dhanak_waiting';
const WAIT_MS = 30 * 60 * 1000;

function takeWaiting(): Product | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(WAITING) ?? 'null');
    sessionStorage.removeItem(WAITING);
    return saved && Date.now() - saved.at < WAIT_MS ? saved.product : null;
  } catch {
    return null;
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, askSignIn } = useAuth();
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('dhanak_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('dhanak_cart', JSON.stringify(cart));
  }, [cart]);

  const putInCart = useCallback((product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const addToCart = useCallback((product: Product) => {
    if (!user) {
      try { sessionStorage.setItem(WAITING, JSON.stringify({ product, at: Date.now() })); } catch { /* storage is off */ }
      askSignIn();
      return false;
    }
    putInCart(product);
    return true;
  }, [user, askSignIn, putInCart]);

  const forgetWaiting = useCallback(() => { takeWaiting(); }, []);

  useEffect(() => {
    if (!user) return;
    const product = takeWaiting();
    if (product) putInCart(product);
  }, [user, putInCart]);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalPrice = cart.reduce((sum, item) => {
    const price = typeof item.price === 'string' ? parseInt((item.price as string).replace(/,/g, '')) : item.price;
    return sum + price * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, forgetWaiting, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, isCartOpen, setIsCartOpen }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
