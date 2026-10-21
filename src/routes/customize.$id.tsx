import { createFileRoute } from "@tanstack/react-router";
import CustomizePizza from "../pages/CustomizePizza.jsx";

export const Route = createFileRoute("/customize/$id")({
  head: () => ({
    meta: [
      { title: "Customize Your Pizza – Pizza Direct" },
      { name: "description", content: "Pick size, crust and toppings for your pizza." },
      { property: "og:title", content: "Customize Your Pizza – Pizza Direct" },
      { property: "og:description", content: "Pick size, crust and toppings." },
    ],
  }),
  component: CustomizeRoute,
});

function CustomizeRoute() {
  const { id } = Route.useParams();
  return <CustomizePizza id={id} />;
}
