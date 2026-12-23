import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

const __dirname = path.dirname(
  fileURLToPath(import.meta.url)
);

const CART_FILE = path.join(
  __dirname,
  "data",
  "cart.json"
);

const DUMMYJSON_URL =
  "https://dummyjson.com/products";

app.use(cors());
app.use(express.json());

// Read cart from JSON file
async function readCart() {
  try {
    const data = await fs.readFile(
      CART_FILE,
      "utf8"
    );

    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save cart to JSON file
async function writeCart(cart) {
  await fs.mkdir(path.dirname(CART_FILE), {
    recursive: true
  });

  await fs.writeFile(
    CART_FILE,
    JSON.stringify(cart, null, 2)
  );
}

// Fetch one product from DummyJSON
async function getProduct(id) {
  const response = await fetch(
    `${DUMMYJSON_URL}/${id}`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Product API failed");
  }

  return response.json();
}

// ===============================
// PRODUCT APIs
// ===============================

// GET all products
app.get("/products", async (req, res) => {
  try {
    const response = await fetch(
      `${DUMMYJSON_URL}?limit=0`
    );

    const data = await response.json();

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET product by ID
app.get("/products/:id", async (req, res) => {
  try {
    const product = await getProduct(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// SEARCH products
app.get("/products/search", async (req, res) => {
  try {
    const q = req.query.q || "";

    const response = await fetch(
      `${DUMMYJSON_URL}/search?q=${encodeURIComponent(q)}`
    );

    const data = await response.json();

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ===============================
// CART APIs
// ===============================

// GET cart
app.get("/cart", async (req, res) => {
  try {
    const cart = await readCart();

    const items = await Promise.all(
      cart.map(async (item) => {
        const product = await getProduct(
          item.productId
        );

        return product
          ? { ...item, product }
          : null;
      })
    );

    res.json({
      items: items.filter(Boolean)
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ADD item to cart
app.post("/cart", async (req, res) => {
  try {
    const productId = Number(
      req.body.productId
    );

    const quantity = Number(
      req.body.quantity || 1
    );

    if (
      !Number.isInteger(productId) ||
      productId < 1 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Invalid product or quantity"
      });
    }

    const product = await getProduct(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const cart = await readCart();

    const existing = cart.find(
      item => item.productId === productId
    );

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        id: String(productId),
        productId,
        quantity
      });
    }

    await writeCart(cart);

    res.status(201).json({
      message: "Product added to cart",
      cart
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// UPDATE quantity
app.put("/cart/:id", async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        message: "Invalid quantity"
      });
    }

    const cart = await readCart();

    const item = cart.find(
      item => item.id === req.params.id
    );

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found"
      });
    }

    item.quantity = quantity;

    await writeCart(cart);

    res.json({
      message: "Quantity updated",
      item
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE single cart item
app.delete("/cart/:id", async (req, res) => {
  try {
    const cart = await readCart();

    const updatedCart = cart.filter(
      item => item.id !== req.params.id
    );

    if (updatedCart.length === cart.length) {
      return res.status(404).json({
        message: "Item not found"
      });
    }

    await writeCart(updatedCart);

    res.json({
      message: "Item removed"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE complete cart
app.delete("/cart/", async (req, res) => {
  try {
    await writeCart([]);

    res.json({
      message: "Cart cleared"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// CART SUMMARY
app.get("/cart/summary", async (req, res) => {
  try {
    const cart = await readCart();

    let itemCount = 0;
    let subtotal = 0;

    for (const item of cart) {
      const product = await getProduct(
        item.productId
      );

      if (product) {
        itemCount += item.quantity;

        subtotal +=
          product.price * item.quantity;
      }
    }

    res.json({
      itemCount,
      subtotal: Number(subtotal.toFixed(2)),
      total: Number(subtotal.toFixed(2))
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// START SERVER
app.listen(PORT, () => {
  console.log(
    `Server running at http://localhost:${PORT}`
  );
});