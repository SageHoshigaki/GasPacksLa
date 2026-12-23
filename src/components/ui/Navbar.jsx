import { useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBagShopping } from "@fortawesome/free-solid-svg-icons";
import { useCartUI } from "../../context/CartUIContext";
import { useCart } from "../../context/CartContext";
import "./BrandMenu.css";

export default function Navbar() {
  const { pathname } = useLocation();
  const { toggleCart } = useCartUI();
  const { cart = [] } = useCart();
  const count = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  return (
    <pack-haus-nav gas="" route={pathname}>
      <button
        slot="cart"
        type="button"
        className="gp-menu-cart"
        aria-label={count ? `Open cart, ${count} items` : "Open cart"}
        onClick={() => toggleCart(true)}
      >
        <FontAwesomeIcon icon={faBagShopping} />
        {count > 0 && <span>{count}</span>}
      </button>
    </pack-haus-nav>
  );
}
