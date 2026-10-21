// Bottom navigation bar: Home, Cart (with item count), Orders.
import { Link } from "@tanstack/react-router";
import { useCart } from "../CartContext";

export default function Navbar() {
  const { itemCount } = useCart();
  return (
    <nav className="navbar">
      <Link to="/" className="nav-link" activeOptions={{ exact: true }}>
        <span className="nav-icon">🏠</span>Home
      </Link>
      <Link to="/cart" className="nav-link">
        <span className="nav-icon">🛒</span>Cart
        {itemCount > 0 && <span className="badge">{itemCount}</span>}
      </Link>
      <Link to="/orders" className="nav-link">
        <span className="nav-icon">📋</span>Orders
      </Link>
    </nav>
  );
}
