// Confirmation screen with demo status tracker.
import { Link } from "@tanstack/react-router";
import { useCart, money, getStatusSteps } from "../CartContext";

export default function OrderConfirmation({ orderId }) {
  const { orders, loaded, nextStatus } = useCart();
  const order = orders.find((o) => o.id === orderId);

  if (!loaded) return <div className="page">Loading…</div>;
  if (!order) return <div className="page empty"><h2>Order not found</h2><Link to="/" className="btn">Back to Home</Link></div>;

  const steps = getStatusSteps(order.orderType);
  const current = steps.indexOf(order.status);

  return (
    <div className="page">
      <div className="success">
        <div className="big-emoji">✅</div>
        <h2>Order Placed Successfully!</h2>
        <p className="muted">Order #{order.id}</p>
      </div>

      <div className="card section">
        <div className="summary-row"><span>Name</span><span>{order.name}</span></div>
        <div className="summary-row"><span>Order Type</span><span>{order.orderType}</span></div>
        <div className="summary-row"><span>Payment</span><span>{order.payment}</span></div>
        <div className="summary-row total"><span>Total</span><span>{money(order.total)}</span></div>
      </div>

      <div className="card section">
        <h3>Order Status</h3>
        {steps.map((s, i) => (
          <div key={s} className={i <= current ? "step done" : "step"}>
            <span className="dot">{i <= current ? "✓" : i + 1}</span>{s}
          </div>
        ))}
        <p className="muted small">Demo only – not real-time tracking.</p>
        <button className="btn btn-outline btn-full" onClick={() => nextStatus(order.id)} disabled={order.status === "Completed"}>
          Demo: Next Status
        </button>
      </div>

      <Link to="/" className="btn btn-full">Back to Home</Link>
    </div>
  );
}
