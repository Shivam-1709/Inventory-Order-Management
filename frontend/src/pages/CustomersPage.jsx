import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";

const emptyForm = { full_name: "", email: "", phone: "" };

export default function CustomersPage() {
  const { api, runAction, loading } = useApp();
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const loadCustomers = async () => {
    const data = await api.getCustomers();
    setCustomers(data);
  };

  useEffect(() => {
    runAction(loadCustomers, null).catch(() => {});
  }, []);

  const validate = () => {
    const next = {};
    if (!form.full_name.trim()) next.full_name = "Name is required";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = "Valid email required";
    }
    if (!form.phone.trim()) next.phone = "Phone is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    await runAction(
      () =>
        api.createCustomer({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        }),
      "Customer created"
    );
    setForm(emptyForm);
    await loadCustomers();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    await runAction(() => api.deleteCustomer(id), "Customer deleted");
    await loadCustomers();
  };

  return (
    <section>
      <div className="page-header">
        <h2>Customers</h2>
        <p>Manage customer records</p>
      </div>

      <div className="grid-2">
        <form className="card form-card" onSubmit={handleSubmit}>
          <h3>Add Customer</h3>
          <label>
            Full Name
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
            {errors.full_name && <span className="field-error">{errors.full_name}</span>}
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </label>
          <button type="submit" className="btn primary" disabled={loading}>
            Add Customer
          </button>
        </form>

        <div className="card">
          <h3>Customer List</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>{c.full_name}</td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>
                      <button className="btn small danger" onClick={() => handleDelete(c.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {customers.length === 0 && <p className="muted">No customers yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
