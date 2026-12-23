const BASE_URL = "/api";

async function request(url, options = {}) {

  const response = await fetch(
    BASE_URL + url,
    {
      ...options,

      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "API request failed"
    );
  }

  return data;
}

export const api = {

  // Products
  getProducts: () =>
    request("/products"),

  searchProducts: (q) =>
    request(
      `/products/search?q=${encodeURIComponent(q)}`
    ),

  getProduct: (id) =>
    request(`/products/${id}`),

  // Cart
  getCart: () =>
    request("/cart"),

  addToCart: (productId) =>
    request("/cart", {
      method: "POST",

      body: JSON.stringify({
        productId,
        quantity: 1
      })
    }),

  updateQuantity: (id, quantity) =>
    request(`/cart/${id}`, {
      method: "PUT",

      body: JSON.stringify({
        quantity
      })
    }),

  removeItem: (id) =>
    request(`/cart/${id}`, {
      method: "DELETE"
    }),

  clearCart: () =>
    request("/cart/", {
      method: "DELETE"
    }),

  getSummary: () =>
    request("/cart/summary")

};