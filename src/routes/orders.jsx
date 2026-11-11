import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "My Orders – Pizza Mont Royal" },
      { name: "description", content: "See your past Pizza Mont Royal orders." },
      { property: "og:title", content: "My Orders – Pizza Mont Royal" },
      { property: "og:description", content: "Your order history." },
    ],
  }),
  component: Orders,
});

// List of past demo orders saved in localStorage.
import { Link } from "@tanstack/react-router";
import { useCart, money } from "../CartContext";

function Orders() {
  const { orders } = useCart();

  if (orders.length === 0) {
    return (
      <div className="page empty">
        <div className="big-emoji">📋</div>
        <h2>No orders yet</h2>
        <Link to="/" className="btn">Order Now</Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>My Orders</h2>
      {orders.map((o) => (
        <Link key={o.id} to="/confirmation/$orderId" params={{ orderId: o.id }} className="card order-card">
          <div className="cart-top">
            <h3>#{o.orderNumber || o.id}</h3>
            <span className="status">{o.status}</span>
          </div>
          <p className="muted small">{new Date(o.date).toLocaleString()} · {o.orderType}</p>
          <div className="price">{money(o.total)}</div>
        </Link>
      ))}
    </div>
  );
}
