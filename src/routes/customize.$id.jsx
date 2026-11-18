import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/customize/$id")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Customize Your Pizza – Pizza Mont Royal" },
      { name: "description", content: "Pick size, crust and toppings for your pizza." },
      { property: "og:title", content: "Customize Your Pizza – Pizza Mont Royal" },
      { property: "og:description", content: "Pick size, crust and toppings." },
    ],
  }),
  component: CustomizeRoute,
});

function CustomizeRoute() {
  const { id } = Route.useParams();
  return <CustomizePizza id={id} />;
}

// Pizza customization: size, crust, extra toppings, remove ingredients.
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { MENU, SIZES, CRUSTS, EXTRA_TOPPINGS } from "../data/menu";
import { useCart, money } from "../CartContext";
import { Button } from '../components/ui/button';
import { useMenu } from '../components/MenuContext';

// Price = base price + size extra + each selected topping.
export function calculatePizzaPrice(basePrice, sizeName, toppingNames) {
  const size = SIZES.find((s) => s.name === sizeName);
  let total = basePrice + size.extra;
  toppingNames.forEach((name) => {
    const topping = EXTRA_TOPPINGS.find((t) => t.name === name);
    total += topping.price;
  });
  return total;
}

// Add a value to a list if missing, otherwise remove it (for checkboxes).
function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function CustomizePizza({ id }) {
  const { menu: MENU, loading } = useMenu();
  const pizza = MENU.find((p) => p.id === id);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [size, setSize] = useState("Small");
  const [crust, setCrust] = useState("Regular");
  const [toppings, setToppings] = useState([]);
  const [removed, setRemoved] = useState([]);

  if (!pizza || pizza.available === false) return <div className="page"><p>{loading ? 'Loading pizza…' : 'Pizza unavailable.'}</p><Link to="/">Back</Link></div>;

  const price = calculatePizzaPrice(pizza.price, size, toppings);

  function handleAdd() {
    addToCart({
      // The key makes identical customizations stack together in the cart.
      key: [pizza.id, size, crust, toppings.join(","), removed.join(",")].join("|"),
      productId: pizza.id, name: pizza.name, size, crust, toppings, removed, price,
    });
    navigate({ to: "/cart" });
  }

  return (
    <div className="page">
      <Link to="/" className="back">← Menu</Link>
      <img src={pizza.image} alt={pizza.name} className="custom-img" width={240} height={240} />
      <h2>{pizza.name}</h2>
      <p className="muted">{pizza.description}</p>

      <div className="card section">
        <h3>Size</h3>
        {SIZES.map((s) => (
          <label key={s.name} className="option">
            <input type="radio" name="size" checked={size === s.name} onChange={() => setSize(s.name)} />
            {s.name} <span className="muted">{s.extra ? "+" + money(s.extra) : "Base price"}</span>
          </label>
        ))}
      </div>

      <div className="card section">
        <h3>Crust</h3>
        {CRUSTS.map((c) => (
          <label key={c} className="option">
            <input type="radio" name="crust" checked={crust === c} onChange={() => setCrust(c)} />
            {c}
          </label>
        ))}
      </div>

      <div className="card section">
        <h3>Extra Toppings</h3>
        {EXTRA_TOPPINGS.map((t) => (
          <label key={t.name} className="option">
            <input type="checkbox" checked={toppings.includes(t.name)} onChange={() => setToppings(toggle(toppings, t.name))} />
            {t.name} <span className="muted">+{money(t.price)}</span>
          </label>
        ))}
      </div>

      <div className="card section">
        <h3>Remove Ingredients (free)</h3>
        {pizza.ingredients.map((ing) => (
          <label key={ing} className="option">
            <input type="checkbox" checked={removed.includes(ing)} onChange={() => setRemoved(toggle(removed, ing))} />
            No {ing}
          </label>
        ))}
      </div>

      <Button className="btn btn-full" onClick={handleAdd}>Add to Cart – {money(price)}</Button>
    </div>
  );
}
