import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";

const emptyForm = { name: "", sku: "", price: "", quantity_in_stock: "" };

export default function ProductsPage() {
  const { api, runAction, loading } = useApp();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  const loadProducts = async () => {
    const data = await api.getProducts();
    setProducts(data);
  };

  useEffect(() => {
    runAction(loadProducts, null).catch(() => {});
  }, []);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.sku.trim()) next.sku = "SKU is required";
    if (!form.price || Number(form.price) <= 0) next.price = "Valid price required";
    if (form.quantity_in_stock === "" || Number(form.quantity_in_stock) < 0) {
      next.quantity_in_stock = "Stock cannot be negative";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      quantity_in_stock: Number(form.quantity_in_stock),
    };

    if (editingId) {
      await runAction(() => api.updateProduct(editingId, payload), "Product updated");
    } else {
      await runAction(() => api.createProduct(payload), "Product created");
    }

    setForm(emptyForm);
    setEditingId(null);
    await loadProducts();
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      quantity_in_stock: String(product.quantity_in_stock),
    });
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await runAction(() => api.deleteProduct(id), "Product deleted");
    await loadProducts();
  };

  return (
    <section>
      <div className="page-header">
        <h2>Products</h2>
        <p>Manage catalog and inventory levels</p>
      </div>

      <div className="grid-2">
        <form className="card form-card" onSubmit={handleSubmit}>
          <h3>{editingId ? "Update Product" : "Add Product"}</h3>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
          <label>
            SKU / Code
            <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            {errors.sku && <span className="field-error">{errors.sku}</span>}
          </label>
          <label>
            Price ($)
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            {errors.price && <span className="field-error">{errors.price}</span>}
          </label>
          <label>
            Quantity in Stock
            <input
              type="number"
              min="0"
              value={form.quantity_in_stock}
              onChange={(e) => setForm({ ...form, quantity_in_stock: e.target.value })}
            />
            {errors.quantity_in_stock && (
              <span className="field-error">{errors.quantity_in_stock}</span>
            )}
          </label>
          <div className="form-actions">
            <button type="submit" className="btn primary" disabled={loading}>
              {editingId ? "Save Changes" : "Add Product"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setErrors({});
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="card">
          <h3>Product List</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.sku}</td>
                    <td>${Number(p.price).toFixed(2)}</td>
                    <td>{p.quantity_in_stock}</td>
                    <td className="actions">
                      <button className="btn small" onClick={() => startEdit(p)}>
                        Edit
                      </button>
                      <button className="btn small danger" onClick={() => handleDelete(p.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <p className="muted">No products yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
