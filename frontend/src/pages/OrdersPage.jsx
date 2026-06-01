import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";

export default function OrdersPage() {
  const { api, runAction, loading } = useApp();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [form, setForm] = useState({ customer_id: "", product_id: "", quantity: "1" });
  const [lineItems, setLineItems] = useState([]);
  const [errors, setErrors] = useState({});

  const loadData = async () => {
    const [orderData, customerData, productData] = await Promise.all([
      api.getOrders(),
      api.getCustomers(),
      api.getProducts(),
    ]);
    setOrders(orderData);
    setCustomers(customerData);
    setProducts(productData);
  };

  useEffect(() => {
    runAction(loadData, null).catch(() => {});
  }, []);

  const addLineItem = () => {
    const next = {};
    if (!form.product_id) next.product_id = "Select a product";
    if (!form.quantity || Number(form.quantity) <= 0) next.quantity = "Valid quantity required";
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    const product = products.find((p) => p.id === Number(form.product_id));
    if (!product) return;
    if (lineItems.some((li) => li.product_id === product.id)) {
      setErrors({ product_id: "Product already added to order" });
      return;
    }
    setLineItems([
      ...lineItems,
      { product_id: product.id, quantity: Number(form.quantity), name: product.name },
    ]);
    setForm({ ...form, product_id: "", quantity: "1" });
    setErrors({});
  };

  const removeLineItem = (productId) => {
    setLineItems(lineItems.filter((li) => li.product_id !== productId));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (!form.customer_id) {
      setErrors({ customer_id: "Select a customer" });
      return;
    }
    if (lineItems.length === 0) {
      setErrors({ items: "Add at least one product to the order" });
      return;
    }

    await runAction(
      () =>
        api.createOrder({
          customer_id: Number(form.customer_id),
          items: lineItems.map(({ product_id, quantity }) => ({ product_id, quantity })),
        }),
      "Order created"
    );
    setForm({ customer_id: "", product_id: "", quantity: "1" });
    setLineItems([]);
    setErrors({});
    await loadData();
  };

  const viewOrder = async (id) => {
    const order = await runAction(() => api.getOrder(id), null);
    setSelectedOrder(order);
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm("Cancel/delete this order? Stock will be restored.")) return;
    await runAction(() => api.deleteOrder(id), "Order cancelled");
    setSelectedOrder(null);
    await loadData();
  };

  return (
    <section>
      <div className="page-header">
        <h2>Orders</h2>
        <p>Create orders and track sales</p>
      </div>

      <div className="grid-2">
        <form className="card form-card" onSubmit={handleCreateOrder}>
          <h3>Create Order</h3>
          <label>
            Customer
            <select
              value={form.customer_id}
              onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.email})
                </option>
              ))}
            </select>
            {errors.customer_id && <span className="field-error">{errors.customer_id}</span>}
          </label>

          <div className="line-item-row">
            <label>
              Product
              <select
                value={form.product_id}
                onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — stock: {p.quantity_in_stock}
                  </option>
                ))}
              </select>
              {errors.product_id && <span className="field-error">{errors.product_id}</span>}
            </label>
            <label>
              Qty
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
              {errors.quantity && <span className="field-error">{errors.quantity}</span>}
            </label>
            <button type="button" className="btn" onClick={addLineItem}>
              Add line
            </button>
          </div>

          {errors.items && <span className="field-error">{errors.items}</span>}

          {lineItems.length > 0 && (
            <ul className="line-items">
              {lineItems.map((li) => (
                <li key={li.product_id}>
                  {li.name} × {li.quantity}
                  <button type="button" className="btn small danger" onClick={() => removeLineItem(li.product_id)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button type="submit" className="btn primary" disabled={loading}>
            Place Order
          </button>
        </form>

        <div className="card">
          <h3>Order List</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.customer_name || `Customer #${o.customer_id}`}</td>
                    <td>${Number(o.total_amount).toFixed(2)}</td>
                    <td>{new Date(o.created_at).toLocaleString()}</td>
                    <td className="actions">
                      <button className="btn small" onClick={() => viewOrder(o.id)}>
                        Details
                      </button>
                      <button className="btn small danger" onClick={() => handleDeleteOrder(o.id)}>
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <p className="muted">No orders yet.</p>}
          </div>
        </div>
      </div>

      {selectedOrder && (
        <div className="card order-detail">
          <div className="detail-header">
            <h3>Order #{selectedOrder.id}</h3>
            <button className="btn ghost" onClick={() => setSelectedOrder(null)}>
              Close
            </button>
          </div>
          <p>
            <strong>Customer:</strong> {selectedOrder.customer_name}
          </p>
          <p>
            <strong>Total:</strong> ${Number(selectedOrder.total_amount).toFixed(2)}
          </p>
          <p>
            <strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product_name}</td>
                    <td>{item.product_sku}</td>
                    <td>{item.quantity}</td>
                    <td>${Number(item.unit_price).toFixed(2)}</td>
                    <td>${Number(item.line_total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
