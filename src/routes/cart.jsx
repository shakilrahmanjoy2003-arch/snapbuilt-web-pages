import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Your Cart – Pizza Mont Royal" },
      { name: "description", content: "Review the items in your Pizza Mont Royal cart." },
      { property: "og:title", content: "Your Cart – Pizza Mont Royal" },
      { property: "og:description", content: "Review your order." },
    ],
  }),
  component: Cart,
});

// Shopping cart screen.
import { Link } from "@tanstack/react-router";
import { useCart, money } from "../CartContext";
import { Button } from '../components/ui/button';

function Cart() {
  const { cart, updateQuantity, removeFromCart, calculateCartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="page empty">
        <div className="big-emoji">🛒</div>
        <h2>Your cart is empty</h2>
        <p className="muted">Hungry? Pick something tasty from the menu.</p>
        <Link to="/" className="btn">Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Your Cart</h2>
      {cart.map((item) => (
        <div key={item.key} className="card cart-item">
          <div className="cart-top">
            <h3>{item.name}</h3>
            <Button variant="link" className="link-btn" onClick={() => removeFromCart(item.key)}>Remove</Button>
          </div>
          {item.size && <p className="muted">{item.size}{item.crust ? ' · ' + item.crust : ''}</p>}
          {item.toppings?.length > 0 && <p className="muted">+ {item.toppings.join(", ")}</p>}
          {item.removed?.length > 0 && <p className="muted">No {item.removed.join(", ")}</p>}
          <div className="cart-bottom">
            <div className="qty">
              <Button variant="ghost" size="icon" aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.key, item.quantity - 1)}>−</Button>
              <span>{item.quantity}</span>
              <Button variant="ghost" size="icon" aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.key, item.quantity + 1)}>+</Button>
            </div>
            <div className="right">
              <div className="muted small">{money(item.price)} each</div>
              <div className="price">{money(item.price * item.quantity)}</div>
            </div>
          </div>
        </div>
      ))}
      <div className="card summary-row total">
        <span>Subtotal</span><span>{money(calculateCartTotal())}</span>
      </div>
      <Link to="/checkout" className="btn btn-full">Proceed to Checkout</Link>
    </div>
  );
}
