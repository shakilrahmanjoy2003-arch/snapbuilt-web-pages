import { createFileRoute } from "@tanstack/react-router";
import Home from "../pages/Home.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pizza Direct – Fresh Pizza, Direct to Your Door" },
      { name: "description", content: "Order pizza, sides, drinks and desserts for pickup or delivery." },
      { property: "og:title", content: "Pizza Direct" },
      { property: "og:description", content: "Fresh Pizza, Direct to Your Door!" },
    ],
  }),
  component: Home,
});
