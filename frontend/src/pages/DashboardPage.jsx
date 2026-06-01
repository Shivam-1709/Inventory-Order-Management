import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";

export default function DashboardPage() {
  const { api, runAction } = useApp();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    runAction(() => api.getDashboard(), null).then(setStats).catch(() => {});
  }, [api, runAction]);

  if (!stats) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your inventory and sales</p>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-label">Total Products</span>
          <strong className="stat-value">{stats.total_products}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Total Customers</span>
          <strong className="stat-value">{stats.total_customers}</strong>
        </article>
        <article className="stat-card">
          <span className="stat-label">Total Orders</span>
          <strong className="stat-value">{stats.total_orders}</strong>
        </article>
        <article className="stat-card warning">
          <span className="stat-label">Low Stock Items</span>
          <strong className="stat-value">{stats.low_stock_products.length}</strong>
        </article>
      </div>

      <div className="card">
        <h3>Low Stock Products (≤ 10 units)</h3>
        {stats.low_stock_products.length === 0 ? (
          <p className="muted">All products are adequately stocked.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {stats.low_stock_products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.sku}</td>
                    <td>${Number(p.price).toFixed(2)}</td>
                    <td>
                      <span className="badge badge-warning">{p.quantity_in_stock}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
