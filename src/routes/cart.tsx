import { createFileRoute } from "@tanstack/react-router";
import Cart from "../pages/Cart.jsx";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart – Pizza Direct" },
      { name: "description", content: "Review the items in your Pizza Direct cart." },
      { property: "og:title", content: "Your Cart – Pizza Direct" },
      { property: "og:description", content: "Review your order." },
    ],
  }),
  component: Cart,
});
