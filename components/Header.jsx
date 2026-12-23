import { ShoppingCart } from "lucide-react";

function Header({ count, onCartClick }) {
  return (
    <header className="header">

      <div className="logo">
        ShopCart
      </div>

      <nav>
        <a href="#home">Home</a>
        <a href="#products">Products</a>
      </nav>

      <button
        className="cart-button"
        onClick={onCartClick}
      >
        <ShoppingCart size={20} />

        Cart

        <span>{count}</span>
      </button>

    </header>
  );
}

export default Header;