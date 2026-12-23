import {
  X,
  Plus,
  Minus,
  Trash2
} from "lucide-react";

function CartDrawer({
  open,
  onClose,
  cart,
  summary,
  onUpdate,
  onRemove,
  onClear
}) {

  if (!open) return null;

  return (
    <div className="cart-overlay">

      <div className="cart-panel">

        <div className="cart-header">

          <h2>Shopping Cart</h2>

          <button onClick={onClose}>
            <X />
          </button>

        </div>

        {cart.length === 0 ? (

          <h3>Your cart is empty</h3>

        ) : (

          cart.map(item => (

            <div
              className="cart-item"
              key={item.id}
            >

              <img
                src={item.product.thumbnail}
                alt={item.product.title}
              />

              <div className="cart-info">

                <h4>{item.product.title}</h4>

                <p>
                  ${(item.product.price * item.quantity).toFixed(2)}
                </p>

                <div className="quantity">

                  <button
                    onClick={() =>
                      item.quantity > 1
                        ? onUpdate(item.id, item.quantity - 1)
                        : onRemove(item.id)
                    }
                  >
                    <Minus size={14} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() =>
                      onUpdate(item.id, item.quantity + 1)
                    }
                  >
                    <Plus size={14} />
                  </button>

                </div>

              </div>

              <button
                onClick={() => onRemove(item.id)}
              >
                <Trash2 size={17} />
              </button>

            </div>

          ))

        )}

        <div className="cart-footer">

          <h3>
            Items: {summary.itemCount}
          </h3>

          <h2>
            Total: ${summary.total.toFixed(2)}
          </h2>

          <button
            className="clear-button"
            onClick={onClear}
          >
            Clear Cart
          </button>

        </div>

      </div>

    </div>
  );
}

export default CartDrawer;