import { createFileRoute, redirect } from "@tanstack/react-router";
import { emailLinkError } from '../lib/auth-rules';

export const Route = createFileRoute("/")({
  beforeLoad: ({ location }) => {
    if (emailLinkError(location.hash, location.searchStr)) throw redirect({ to: '/auth', search: { emailLinkExpired: true } });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(menuQueryOptions),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Pizza Mont Royal – Fresh Pizza, Direct to Your Door" },
      { name: "description", content: "Order pizza, sides, drinks and desserts for pickup or delivery." },
      { property: "og:title", content: "Pizza Mont Royal" },
      { property: "og:description", content: "Fresh Pizza, Direct to Your Door!" },
    ],
  }),
  component: Home,
});

// Home / menu screen with category tabs and product cards.
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MENU, CATEGORIES } from "../data/menu";
import { useCart, money } from "../CartContext";
import MenuProduct from '../components/MenuProduct';
import { Button } from '../components/ui/button';
import { filterDrinks } from '../lib/order-rules';
import { useMenu, menuQueryOptions } from '../components/MenuContext';

function Home() {
  const [category, setCategory] = useState("Pizzas");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('All');
  const { menu: MENU, loading, error } = useMenu();

  const categoryProducts = category === 'Drinks' ? filterDrinks(MENU, brand) : MENU.filter(p => p.category === category);
  const products = (search.trim() ? MENU.filter(p => category !== 'Drinks' || brand === 'All' || p.category !== 'Drinks' || p.brand === brand) : categoryProducts).filter(p => p.name.toLowerCase().includes(search.trim().toLowerCase()));

  // Non-pizza items go straight into the cart.
  function showAdded(name) {
    setMessage(name + " added to cart!");
    setTimeout(() => setMessage(""), 1500);
  }

  return (
    <div className="page">
      <header className="home-header">
        <h1>🍕 Pizza Mont Royal</h1>
        <p>Fresh Pizza, Direct to Your Door!</p>
      </header>
      <input className="input" type="search" aria-label="Search menu" placeholder="Search menu…" value={search} onChange={e => setSearch(e.target.value)} />

      <div className="tabs">
        {CATEGORIES.map((c) => (
          <Button key={c} className={c === category ? "tab active" : "tab"} onClick={() => { setCategory(c); setSearch(''); }}>
            {c}
          </Button>
        ))}
      </div>
      {category === 'Drinks' && <div className="tabs brand-tabs">{['All', 'Coca-Cola', 'Pepsi', 'Other'].map(b => <Button key={b} className={brand === b ? 'tab active' : 'tab'} onClick={() => setBrand(b)}>{b}</Button>)}</div>}

      <div className="product-list">
        {products.map(p => <MenuProduct key={p.id} product={p} onAdded={showAdded} />)}
        {error && <p className="error">Menu temporarily unavailable.</p>}
        {!products.length && <p className="muted">{loading ? 'Loading menu…' : 'No matching menu items.'}</p>}
      </div>

      {message && <div className="toast">{message}</div>}
    </div>
  );
}
