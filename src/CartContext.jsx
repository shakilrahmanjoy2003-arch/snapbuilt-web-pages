// Shares the cart (useState) with every screen and saves it in localStorage.
import { createContext, useContext, useEffect, useState } from "react";
export { getStatusSteps } from './lib/order-rules';

const CartContext = createContext(null);

// Read a saved list from localStorage (returns [] if nothing saved).
function loadList(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Load saved cart and orders once when the app opens.
  useEffect(() => {
    setCart(loadList("cart"));
    setOrders(loadList("orders"));
    setLoaded(true);
  }, []);

  // Save whenever the cart or orders change.
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [cart, orders, loaded]);

  // Add an item. Each item: { key, name, size, crust, toppings, removed, price, quantity }
  function addToCart(item, quantity = 1) {
    setCart(current => {
      const existing = current.find(c => c.key === item.key);
      if (existing) return current.map(c => c.key === item.key ? { ...c, quantity: Math.min(99, c.quantity + quantity) } : c);
      return [...current, { ...item, quantity }];
    });
  }

  function removeFromCart(key) {
    setCart(current => current.filter((c) => c.key !== key));
  }

  // Set a new quantity; going to 0 removes the item.
  function updateQuantity(key, quantity) {
    if (quantity <= 0) return removeFromCart(key);
    setCart(current => current.map((c) => (c.key === key ? { ...c, quantity: Math.min(99, quantity) } : c)));
  }

  // Subtotal = sum of price x quantity
  function calculateCartTotal() {
    return cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  }

  // Create an order, save it, empty the cart, and return the new order.
  function placeOrder(order) {
    setOrders(current => [order, ...current.filter(o => o.id !== order.id)]);
    setCart([]);
    return order;
  }

  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, orders, loaded, itemCount, addToCart, removeFromCart, updateQuantity, calculateCartTotal, placeOrder }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

// Format a number as Canadian dollars, e.g. 12.5 -> "$12.50"
export function money(n) {
  return "$" + n.toFixed(2);
}
