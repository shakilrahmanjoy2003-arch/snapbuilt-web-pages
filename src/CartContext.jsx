// Shares the cart (useState) with every screen and saves it in localStorage.
import { createContext, useContext, useEffect, useState } from "react";
import { TAX_RATE, DELIVERY_FEE } from "./data/menu";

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
  function addToCart(item) {
    const existing = cart.find((c) => c.key === item.key);
    if (existing) {
      updateQuantity(item.key, existing.quantity + 1);
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  }

  function removeFromCart(key) {
    setCart(cart.filter((c) => c.key !== key));
  }

  // Set a new quantity; going to 0 removes the item.
  function updateQuantity(key, quantity) {
    if (quantity <= 0) return removeFromCart(key);
    setCart(cart.map((c) => (c.key === key ? { ...c, quantity } : c)));
  }

  // Subtotal = sum of price x quantity
  function calculateCartTotal() {
    return cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
  }

  // Create an order, save it, empty the cart, and return the new order.
  function placeOrder(details) {
    const subtotal = calculateCartTotal();
    const deliveryFee = details.orderType === "Delivery" ? DELIVERY_FEE : 0;
    const tax = (subtotal + deliveryFee) * TAX_RATE;
    const order = {
      ...details,
      id: "PD" + Math.floor(1000 + Math.random() * 9000),
      items: cart,
      subtotal,
      deliveryFee,
      tax,
      total: subtotal + deliveryFee + tax,
      status: "Received",
      date: new Date().toLocaleString(),
    };
    setOrders([order, ...orders]);
    setCart([]);
    return order;
  }

  // Demo only: move an order to its next status.
  function nextStatus(orderId) {
    setOrders(
      orders.map((o) => {
        if (o.id !== orderId) return o;
        const steps = getStatusSteps(o.orderType);
        const i = steps.indexOf(o.status);
        return { ...o, status: steps[Math.min(i + 1, steps.length - 1)] };
      })
    );
  }

  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, orders, loaded, itemCount, addToCart, removeFromCart, updateQuantity, calculateCartTotal, placeOrder, nextStatus }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Status list depends on pickup or delivery.
export function getStatusSteps(orderType) {
  const middle = orderType === "Delivery" ? "Out for Delivery" : "Ready for Pickup";
  return ["Received", "Preparing", middle, "Completed"];
}

export function useCart() {
  return useContext(CartContext);
}

// Format a number as Canadian dollars, e.g. 12.5 -> "$12.50"
export function money(n) {
  return "$" + n.toFixed(2);
}
