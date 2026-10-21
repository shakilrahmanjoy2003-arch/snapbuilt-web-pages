import { createFileRoute } from "@tanstack/react-router";
import Checkout from "../pages/Checkout.jsx";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout – Pizza Direct" },
      { name: "description", content: "Choose pickup or delivery and place your order." },
      { property: "og:title", content: "Checkout – Pizza Direct" },
      { property: "og:description", content: "Place your pizza order." },
    ],
  }),
  component: Checkout,
});
