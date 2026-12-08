import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Checkout – Pizza Mont Royal" },
      { name: "description", content: "Choose pickup or delivery and place your order." },
      { property: "og:title", content: "Checkout – Pizza Mont Royal" },
      { property: "og:description", content: "Place your pizza order." },
    ],
  }),
  component: Checkout,
});

// Checkout: order type, customer info, payment and summary.
import { useRef, useState } from "react";
import { useServerFn } from '@tanstack/react-start';
import { createOrder } from '../lib/orders.functions';
import { calculateOrderTotal, priceOrderItems } from '../lib/order-rules';
import { useMenu } from '../components/MenuContext';
import { Button } from '../components/ui/button';
import { Link, useNavigate } from "@tanstack/react-router";
import { useCart, money } from "../CartContext";
import { TAX_RATE } from "../data/menu";

function Checkout() {
  const { cart, placeOrder } = useCart();
  const { menu } = useMenu();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState("Pickup");
  const [payment, setPayment] = useState("Pay at Pickup / Delivery");
  const [form, setForm] = useState({ name: "", phone: "", street: "", city: "", postal: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef(null);
  const saveOrder = useServerFn(createOrder);

  if (cart.length === 0) {
    return (
      <div className="page empty">
        <h2>Nothing to check out</h2>
        <Link to="/" className="btn">Browse Menu</Link>
      </div>
    );
  }

  // Show the employee's latest prices and availability before the customer orders.
  let currentItems = cart; let menuProblem = '';
  try { if (menu.length) currentItems = priceOrderItems(cart, menu); } catch (err) { menuProblem = err.message + '. Please update your cart.'; }
  const { subtotal, deliveryFee, tax, total } = calculateOrderTotal(currentItems, orderType);

  // Update one form field by its name.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Basic validation, then save the order and go to confirmation.
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return setError("Please enter your name and phone number.");
    if (orderType === "Delivery" && (!form.street.trim() || !form.city.trim() || !form.postal.trim()))
      return setError("Please fill in your full delivery address.");
    setError("");
    if (busy || menuProblem) return;
    setBusy(true);
    if (!request.current) request.current = { requestId: crypto.randomUUID(), receiptToken: crypto.randomUUID() };
    try {
      const order = await saveOrder({ data: { ...form, orderType, payment, items: cart, ...request.current } });
      placeOrder(order);
      navigate({ to: "/confirmation/$orderId", params: { orderId: order.id } });
    } catch (err) {
      setError(err.message || 'Could not save your order. Please try again.');
    } finally { setBusy(false); }
  }

  return (
    <form className="page" onSubmit={handleSubmit}>
      <h2>Checkout</h2>

      <div className="card section">
        <h3>Order Type</h3>
        <div className="toggle">
          {["Pickup", "Delivery"].map((t) => (
            <Button type="button" key={t} className={orderType === t ? "tab active" : "tab"} onClick={() => setOrderType(t)}>
              {t === "Pickup" ? "🏪 Pickup" : "🛵 Delivery"}
            </Button>
          ))}
        </div>
      </div>

      <div className="card section">
        <h3>Your Information</h3>
        <input className="input" name="name" placeholder="Full Name" value={form.name} onChange={handleChange} />
        <input className="input" name="phone" type="tel" placeholder="Phone Number" value={form.phone} onChange={handleChange} />
        {orderType === "Delivery" && (
          <>
            <input className="input" name="street" placeholder="Street Address" value={form.street} onChange={handleChange} />
            <input className="input" name="city" placeholder="City" value={form.city} onChange={handleChange} />
            <input className="input" name="postal" placeholder="Postal Code" value={form.postal} onChange={handleChange} />
          </>
        )}
      </div>

      <div className="card section">
        <h3>Payment</h3>
        {["Pay Online (Demo Only)", "Pay at Pickup / Delivery"].map((p) => (
          <label key={p} className="option">
            <input type="radio" name="payment" checked={payment === p} onChange={() => setPayment(p)} />
            {p}
          </label>
        ))}
        {payment === "Pay Online (Demo Only)" && (
          <p className="notice">This is a simulated payment for a college project. No card details are needed and no money is charged.</p>
        )}
      </div>

      <div className="card section">
        <h3>Order Summary</h3>
        <div className="summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="summary-row"><span>Delivery Fee</span><span>{money(deliveryFee)}</span></div>
        <div className="summary-row"><span>Tax ({Math.round(TAX_RATE * 100)}%)</span><span>{money(tax)}</span></div>
        <div className="summary-row total"><span>Total</span><span>{money(total)}</span></div>
      </div>

      {error && <p className="error">{error}</p>}
      <Button type="submit" className="btn btn-full" disabled={busy}>{busy ? 'Saving Order…' : 'Place Order'}</Button>
    </form>
  );
}
