// Home / menu screen with category tabs and product cards.
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MENU, CATEGORIES } from "../data/menu";
import { useCart, money } from "../CartContext";

export default function Home() {
  const [category, setCategory] = useState("Pizzas");
  const [message, setMessage] = useState("");
  const { addToCart } = useCart();

  const products = MENU.filter((p) => p.category === category);

  // Non-pizza items go straight into the cart.
  function addSimpleItem(p) {
    addToCart({ key: p.id, name: p.name, price: p.price });
    setMessage(p.name + " added to cart!");
    setTimeout(() => setMessage(""), 1500);
  }

  return (
    <div className="page">
      <header className="home-header">
        <h1>🍕 Pizza Direct</h1>
        <p>Fresh Pizza, Direct to Your Door!</p>
      </header>

      <div className="tabs">
        {CATEGORIES.map((c) => (
          <button key={c} className={c === category ? "tab active" : "tab"} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="product-list">
        {products.map((p) => (
          <div key={p.id} className="card product">
            {p.image ? (
              <img src={p.image} alt={p.name} className="product-img" loading="lazy" width={96} height={96} />
            ) : (
              <div className="product-emoji">{p.emoji}</div>
            )}
            <div className="product-info">
              <h3>{p.name}</h3>
              <p className="muted">{p.description}</p>
              <div className="product-bottom">
                <span className="price">{p.category === "Pizzas" ? "From " : ""}{money(p.price)}</span>
                {p.category === "Pizzas" ? (
                  <Link to="/customize/$id" params={{ id: p.id }} className="btn btn-small">Customize</Link>
                ) : (
                  <button className="btn btn-small" onClick={() => addSimpleItem(p)}>Add</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {message && <div className="toast">{message}</div>}
    </div>
  );
}
