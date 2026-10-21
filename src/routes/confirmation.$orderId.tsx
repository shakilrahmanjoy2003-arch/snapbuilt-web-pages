import { createFileRoute } from "@tanstack/react-router";
import OrderConfirmation from "../pages/OrderConfirmation.jsx";

export const Route = createFileRoute("/confirmation/$orderId")({
  head: () => ({
    meta: [
      { title: "Order Confirmed – Pizza Direct" },
      { name: "description", content: "Your Pizza Direct order status." },
      { property: "og:title", content: "Order Confirmed – Pizza Direct" },
      { property: "og:description", content: "Track your demo order status." },
    ],
  }),
  component: ConfirmationRoute,
});

function ConfirmationRoute() {
  const { orderId } = Route.useParams();
  return <OrderConfirmation orderId={orderId} />;
}
