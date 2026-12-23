import { useEffect, useState } from "react";

import {
  Search,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Headphones,
  ArrowRight,
  Sparkles,
  X
} from "lucide-react";

import Header from "./components/Header";
import ProductCard from "./components/ProductCard";
import CartDrawer from "./components/CartDrawer";

import { api } from "./api";

function App() {

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  const [summary, setSummary] = useState({
    itemCount: 0,
    subtotal: 0,
    total: 0
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch products from Express
  useEffect(() => {

    const timer = setTimeout(async () => {

      try {

        setLoading(true);

        const data = search.trim()
          ? await api.searchProducts(search)
          : await api.getProducts();

        setProducts(data.products || []);
        setError("");

      } catch (err) {

        setError(err.message);

      } finally {

        setLoading(false);

      }

    }, 300);

    return () => clearTimeout(timer);

  }, [search]);

  // Fetch cart
  const fetchCart = async () => {

    try {

      const cartData = await api.getCart();
      const summaryData = await api.getSummary();

      setCart(cartData.items || []);
      setSummary(summaryData);

    } catch (err) {

      setError(err.message);

    }

  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Add product
  const addToCart = async (product) => {

    try {

      await api.addToCart(product.id);

      await fetchCart();

      setMessage(`${product.title} added to cart!`);

      setTimeout(() => setMessage(""), 2500);

    } catch (err) {

      setError(err.message);

    }

  };

  // Update quantity
  const updateQuantity = async (id, quantity) => {

    try {

      await api.updateQuantity(id, quantity);

      await fetchCart();

    } catch (err) {

      setError(err.message);

    }

  };

  // Remove item
  const removeItem = async (id) => {

    try {

      await api.removeItem(id);

      await fetchCart();

    } catch (err) {

      setError(err.message);

    }

  };

  // Clear cart
  const clearCart = async () => {

    try {

      await api.clearCart();

      await fetchCart();

    } catch (err) {

      setError(err.message);

    }

  };

  // Categories from product data
  const categories = [
    "All",
    ...new Set(products.map(p => p.category))
  ];

  // Filter products
  const filteredProducts =
    category === "All"
      ? products
      : products.filter(
          p => p.category === category
        );

  return (

    <div className="website">

      {/* NAVBAR */}

      <Header
        count={summary.itemCount}
        onCartClick={() => setCartOpen(true)}
      />

      {/* HERO SECTION */}

      <section className="hero-section">

        <div className="hero-content">

          <span className="hero-label">
            <Sparkles size={15} />
            NEW COLLECTION 2026
          </span>

          <h1>
            Discover Your
            <br />

            <span>Style & Lifestyle.</span>
          </h1>

          <p>
            Find everything you love in one place.
            Shop amazing products at affordable prices.
          </p>

          <a href="#products" className="shop-now">
            Shop Now
            <ArrowRight size={18} />
          </a>

          <div className="hero-stats">

            <div>
              <h3>1000+</h3>
              <span>Products</span>
            </div>

            <div>
              <h3>Best</h3>
              <span>Deals</span>
            </div>

            <div>
              <h3>Easy</h3>
              <span>Shopping</span>
            </div>

          </div>

        </div>

        <div className="hero-image">

          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
            alt="Shopping collection"
          />

          <div className="floating-card">
            <span>✨ Special offer</span>
            <h3>Find your favourites!</h3>
          </div>

        </div>

      </section>

      {/* BENEFITS */}

      <section className="benefits">

        <div className="benefit-card">
          <Truck size={27} />
          <div>
            <h3>Free Shipping</h3>
            <p>On selected orders</p>
          </div>
        </div>

        <div className="benefit-card">
          <ShieldCheck size={27} />
          <div>
            <h3>Secure Shopping</h3>
            <p>Safe shopping experience</p>
          </div>
        </div>

        <div className="benefit-card">
          <Headphones size={27} />
          <div>
            <h3>Customer Support</h3>
            <p>We're here to help</p>
          </div>
        </div>

      </section>

      {/* PRODUCT SECTION */}

      <section className="products-section" id="products">

        <div className="product-heading">

          <div>

            <span className="section-subtitle">
              OUR COLLECTION
            </span>

            <h2>
              Explore Our Products
            </h2>

            <p>
              Find something special for yourself.
            </p>

          </div>

          <div className="search-box">

            <Search size={20} />

            <input
              type="text"
              placeholder="Search your favourite products..."
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setCategory("All");
              }}
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}

          </div>

        </div>

        {/* CATEGORY FILTER */}

        <div className="category-section">

          {categories.map(item => (

            <button
              key={item}
              className={
                category === item
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => setCategory(item)}
            >

              {item === "All"
                ? "All Products"
                : item.replaceAll("-", " ")}

            </button>

          ))}

        </div>

        {/* ERROR */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* LOADING */}

        {loading ? (

          <div className="loading">
            <div className="spinner"></div>
            <h3>Loading amazing products...</h3>
          </div>

        ) : (

          <>

            <div className="results-count">
              Showing {filteredProducts.length} products
            </div>

            <div className="product-grid">

              {filteredProducts.map(product => (

                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                />

              ))}

            </div>

            {filteredProducts.length === 0 && (

              <div className="no-products">
                <ShoppingBag size={45} />

                <h2>No products found!</h2>

                <p>
                  Try searching for something else.
                </p>

              </div>

            )}

          </>

        )}

      </section>

      {/* NEWSLETTER */}

      <section className="newsletter">

        <div>
          <span>STAY UPDATED</span>

          <h2>
            Shopping made simple.
          </h2>

          <p>
            Discover great products and amazing deals
            in our collection.
          </p>
        </div>

        <a href="#products">
          Explore Products
          <ArrowRight size={17} />
        </a>

      </section>

      {/* FOOTER */}

      <footer className="footer">

        <h2>ShopCart.</h2>

        <p>
          Your favourite destination for online shopping.
        </p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
        </div>

        <hr />

        <small>
          © 2026 ShopCart. All rights reserved.
        </small>

      </footer>

      {/* CART */}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        summary={summary}
        onUpdate={updateQuantity}
        onRemove={removeItem}
        onClear={clearCart}
      />

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="success-toast">
          <ShoppingBag size={18} />
          {message}
        </div>
      )}

    </div>

  );

}

export default App;