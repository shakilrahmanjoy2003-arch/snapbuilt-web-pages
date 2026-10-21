import { createFileRoute } from "@tanstack/react-router";
import Orders from "../pages/Orders.jsx";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My Orders – Pizza Direct" },
      { name: "description", content: "See your past Pizza Direct orders." },
      { property: "og:title", content: "My Orders – Pizza Direct" },
      { property: "og:description", content: "Your order history." },
    ],
  }),
  component: Orders,
});
