export const BASE_URL = "http://192.168.31.89:3000";

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export function getCategories() {
  return request("/products/categories");
}

export function getProductsByCategory(category) {
  const slug = encodeURIComponent(String(category));
  return request(`/products/category/${slug}`);
}

export function getProductById(id) {
  const slug = encodeURIComponent(String(id));
  return request(`/products/${slug}`);
}

