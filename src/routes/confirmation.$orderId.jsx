import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/confirmation/$orderId")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Order Confirmed – Pizza Mont Royal" },
      { name: "description", content: "Your Pizza Mont Royal order status." },
      { property: "og:title", content: "Order Confirmed – Pizza Mont Royal" },
      { property: "og:description", content: "Track your live order status." },
    ],
  }),
  component: ConfirmationRoute,
});

function ConfirmationRoute() {
  const { orderId } = Route.useParams();
  return <OrderConfirmation orderId={orderId} />;
}

// Confirmation screen with demo status tracker.
import { Link } from "@tanstack/react-router";
import { useCart, money, getStatusSteps } from "../CartContext";
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { getPrivateReceipt } from '../lib/orders.functions';
import { useOrderProgress } from '../hooks/use-order-progress';
import Tracking from '../components/Tracking';
import Receipt from '../components/Receipt';

function OrderConfirmation({ orderId }) {
  const { orders, loaded } = useCart();
  const saved = orders.find((o) => o.id === orderId);
  const [receipt, setReceipt] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const fetchReceipt = useServerFn(getPrivateReceipt);
  const { progress, error, connected } = useOrderProgress(orderId, saved?.receiptToken);
  useEffect(() => {
    if (!saved?.receiptToken) return;
    let active = true;
    fetchReceipt({ data: { id: orderId, token: saved.receiptToken } }).then(data => { if (active) setReceipt(data); }).catch(() => { if (active) setReceiptError('Could not load your saved receipt.'); });
    return () => { active = false; };
  }, [orderId, saved?.receiptToken, fetchReceipt]);
  const order = receipt || saved;

  if (!loaded) return <div className="page">Loading…</div>;
  if (!order && !progress) return <div className="page empty"><h2>Order not found</h2>{error && <p className="error">{error}</p>}<Link to="/" className="btn">Back to Home</Link></div>;


  return (
    <div className="page">
      <div className="success">
        <div className="big-emoji">✅</div>
        <h2>{order ? 'Order Placed Successfully!' : 'Order Tracking'}</h2>
        <p className="muted">Order #{order?.orderNumber || 'PD-' + orderId.replaceAll('-', '').slice(0, 12).toUpperCase()}</p>
      </div>

      {order && <div className="section">
        <div className="summary-row"><span>Name</span><span>{order.name}</span></div>
        <div className="summary-row"><span>Order Type</span><span>{order.orderType}</span></div>
        <div className="summary-row"><span>Payment</span><span>{order.payment}</span></div>
        <div className="summary-row total"><span>Total</span><span>{money(order.total)}</span></div>
      </div>}

      {progress && <Tracking progress={progress} connected={connected} />}
      {error && <p className="error">{error}</p>}
      {receiptError && <p className="error">{receiptError}</p>}
      {order && <Receipt order={order} />}

      <Link to="/" className="btn btn-full">Back to Home</Link>
    </div>
  );
}
