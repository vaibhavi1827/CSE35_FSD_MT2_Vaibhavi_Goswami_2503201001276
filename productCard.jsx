import { Plus } from "lucide-react";

function ProductCard({ product, onAdd }) {

  return (
    <div className="product-card">

      <div className="product-image">

        <img
          src={product.thumbnail}
          alt={product.title}
        />

      </div>

      <div className="product-details">

        <h3>{product.title}</h3>

        <p className="category">
          {product.category}
        </p>

        <div className="price-row">

          <h3>
            ${product.price}
          </h3>

          <span>
            ⭐ {product.rating}
          </span>

        </div>

        <button
          className="add-button"
          onClick={() => onAdd(product)}
        >
          <Plus size={17} />
          Add to Cart
        </button>

      </div>

    </div>
  );
}

export default ProductCard;