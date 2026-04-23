import { useEffect, useState } from "react";

const API_URL = "http://localhost:3001/api";

const BRANDS = [
  { id: "cetaphil", name: "Cetaphil" },
  { id: "dot-key", name: "Dot & Key" },
  { id: "the-ordinary", name: "The Ordinary" },
  { id: "minimalist", name: "Minimalist" },
  { id: "plum", name: "Plum" },
  { id: "innisfree", name: "Innisfree" },
  { id: "laneige", name: "Laneige" },
  { id: "mamaearth", name: "Mamaearth" },
];

const emptyProduct = {
  brand: "cetaphil",
  name: "",
  category: "serum",
  price: "",
  originalPrice: "",
  rating: "4.5",
  reviews: "0",
  skinType: "all",
  concern: "",
  icon: "",
  badge: "",
  desc: "",
};

const roleLabels = {
  user: "Customer",
  company_admin: "Company Admin",
  superadmin: "Superadmin",
};

const brandName = (id) => BRANDS.find((brand) => brand.id === id)?.name || id || "All brands";

const splitList = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const productToForm = (product) => ({
  brand: product.brand || "cetaphil",
  name: product.name || "",
  category: product.category || "serum",
  price: String(product.price || ""),
  originalPrice: product.originalPrice ? String(product.originalPrice) : "",
  rating: String(product.rating || "4.5"),
  reviews: String(product.reviews || "0"),
  skinType: Array.isArray(product.skinType) ? product.skinType.join(", ") : "",
  concern: Array.isArray(product.concern) ? product.concern.join(", ") : "",
  icon: product.icon || "",
  badge: product.badge || "",
  desc: product.desc || "",
});

const formToProduct = (form, user) => ({
  brand: user?.role === "company_admin" ? user.company_brand : form.brand,
  name: form.name.trim(),
  category: form.category.trim(),
  price: Number(form.price),
  originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
  rating: Number(form.rating),
  reviews: Number(form.reviews),
  skinType: splitList(form.skinType),
  concern: splitList(form.concern),
  icon: form.icon.trim() || null,
  badge: form.badge || null,
  desc: form.desc.trim(),
});

export function Auth({ type, onAuthSuccess }) {
  const [portal, setPortal] = useState(type === "register" ? "customer" : "customer");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (type === "register") {
        const regRes = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) throw new Error(regData.error);
      }

      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, portal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem("token", data.token);
      onAuthSuccess?.(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--cream)", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 460, background: "#fff", borderRadius: 24, boxShadow: "var(--shadow-lg)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg,#1E1A16 0%,#3D2E20 100%)", padding: "34px 40px 28px" }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "var(--terracotta)", marginBottom: 8 }}>
            {type === "login" ? "Choose login type" : "Customer signup"}
          </p>
          <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 28, fontWeight: 400, color: "#fff", marginBottom: 8 }}>
            {type === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,.52)", lineHeight: 1.6 }}>
            Customers shop and track orders. Company admins manage their own brand products. Superadmin manages everything.
          </p>
        </div>

        <div style={{ padding: "28px 40px 36px" }}>
          {type === "login" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 18 }}>
              {[
                ["customer", "User"],
                ["company_admin", "Company"],
                ["superadmin", "Superadmin"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPortal(value)}
                  style={{
                    border: portal === value ? "1px solid var(--terracotta)" : "1px solid var(--sand)",
                    background: portal === value ? "var(--terra-light)" : "var(--cream)",
                    color: portal === value ? "var(--terra-dark)" : "var(--muted)",
                    borderRadius: 12,
                    padding: "10px 8px",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 800,
                    fontFamily: "'Nunito',sans-serif",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div style={{ background: "#FFF0EC", border: "1px solid #F4C4B4", borderRadius: 10, padding: "10px 14px", marginBottom: 18, fontSize: 13, color: "var(--terra-dark)", fontWeight: 600 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "var(--muted)" }}>
              Username
              <input value={username} onChange={(e) => setUsername(e.target.value)} required style={inputStyle} />
            </label>
            <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", color: "var(--muted)" }}>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={inputStyle} />
            </label>
            <button type="submit" disabled={loading} style={{ marginTop: 6, padding: 14, background: loading ? "#C0B4AD" : "var(--terracotta)", color: "#fff", border: "none", borderRadius: 12, cursor: loading ? "not-allowed" : "pointer", fontWeight: 800, fontSize: 14, fontFamily: "'Nunito',sans-serif" }}>
              {loading ? "Please wait..." : type === "login" ? "Sign In" : "Create Customer Account"}
            </button>
          </form>
          {type === "login" && portal === "superadmin" && (
            <p style={{ marginTop: 14, fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>
              Default superadmin is <strong>superadmin</strong> / <strong>superadmin123</strong> unless changed in backend env.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function OrderHistory({ token, fmt, user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_URL}/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  return (
    <div style={{ padding: 40, maxWidth: 860, margin: "0 auto" }}>
      <p style={eyebrow}>Logged in as {user?.username || "Customer"}</p>
      <h1 style={titleStyle}>Your Orders</h1>
      {loading ? <p>Loading orders...</p> : orders.length === 0 ? <p style={{ color: "var(--muted)" }}>No orders yet.</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {orders.map((order) => (
            <div key={order.id} style={cardStyle}>
              <strong>Order #{order.id}</strong>
              <span style={{ color: "var(--terracotta)", fontWeight: 800 }}>{fmt(order.total_price)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminPanel({ token, fmt, user, onProductsChanged }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [adminForm, setAdminForm] = useState({ username: "", password: "", role: "company_admin", companyBrand: "cetaphil" });
  const [message, setMessage] = useState("");

  const isSuperadmin = user?.role === "superadmin";

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const loadAdminData = async () => {
    const [productRes, orderRes, userRes] = await Promise.all([
      fetch(`${API_URL}/admin/products`, { headers: { Authorization: `Bearer ${token}` } }),
      fetch(`${API_URL}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } }),
      isSuperadmin ? fetch(`${API_URL}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }) : Promise.resolve(null),
    ]);

    const productData = await productRes.json();
    const orderData = await orderRes.json();
    const userData = userRes ? await userRes.json() : [];
    setProducts(Array.isArray(productData) ? productData : []);
    setOrders(Array.isArray(orderData) ? orderData : []);
    setUsers(Array.isArray(userData) ? userData : []);
  };

  useEffect(() => {
    loadAdminData().catch((err) => setMessage(err.message));
  }, [token, user?.role]);

  const saveProduct = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/products${editingId ? `/${editingId}` : ""}`, {
      method: editingId ? "PUT" : "POST",
      headers: authHeaders,
      body: JSON.stringify(formToProduct(form, user)),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not save product");
      return;
    }
    setMessage(editingId ? "Product updated" : "Product added");
    setEditingId(null);
    setForm(emptyProduct);
    await loadAdminData();
    onProductsChanged?.();
  };

  const deleteProduct = async (id) => {
    if (!confirm("Remove this product?")) return;
    const res = await fetch(`${API_URL}/products/${id}`, { method: "DELETE", headers: authHeaders });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not remove product");
      return;
    }
    setMessage("Product removed");
    await loadAdminData();
    onProductsChanged?.();
  };

  const createAdmin = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/admin/users`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(adminForm),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not create admin");
      return;
    }
    setMessage("Admin account created");
    setAdminForm({ username: "", password: "", role: "company_admin", companyBrand: "cetaphil" });
    await loadAdminData();
  };

  if (!user || !["company_admin", "superadmin"].includes(user.role)) {
    return <div style={{ padding: 40 }}>Admin access required.</div>;
  }

  return (
    <div style={{ padding: 40, maxWidth: 1180, margin: "0 auto" }}>
      <p style={eyebrow}>{roleLabels[user.role]} Dashboard</p>
      <h1 style={titleStyle}>{isSuperadmin ? "Manage All Companies" : `${brandName(user.company_brand)} Products`}</h1>
      {message && <div style={{ ...cardStyle, marginBottom: 18, color: "var(--terra-dark)", background: "var(--terra-light)" }}>{message}</div>}

      <div style={{ display: "grid", gridTemplateColumns: isSuperadmin ? "1.4fr .9fr" : "1fr", gap: 22, alignItems: "start" }}>
        <section style={panelStyle}>
          <h3 style={sectionTitle}>{editingId ? "Edit Product" : "Add Product"}</h3>
          <form onSubmit={saveProduct} style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
            {isSuperadmin && (
              <label style={labelStyle}>Company
                <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} style={inputStyle}>
                  {BRANDS.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                </select>
              </label>
            )}
            <label style={labelStyle}>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={inputStyle} /></label>
            <label style={labelStyle}>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required style={inputStyle} /></label>
            <label style={labelStyle}>Price<input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required style={inputStyle} /></label>
            <label style={labelStyle}>Original Price<input type="number" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} style={inputStyle} /></label>
            <label style={labelStyle}>Rating<input type="number" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} required style={inputStyle} /></label>
            <label style={labelStyle}>Reviews<input type="number" value={form.reviews} onChange={(e) => setForm({ ...form, reviews: e.target.value })} required style={inputStyle} /></label>
            <label style={labelStyle}>Skin Types<input value={form.skinType} onChange={(e) => setForm({ ...form, skinType: e.target.value })} placeholder="dry, oily, all" style={inputStyle} /></label>
            <label style={labelStyle}>Concerns<input value={form.concern} onChange={(e) => setForm({ ...form, concern: e.target.value })} placeholder="acne, hydration" style={inputStyle} /></label>
            <label style={labelStyle}>Badge<input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="new, sale, bestseller" style={inputStyle} /></label>
            <label style={labelStyle}>Icon<input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} style={inputStyle} /></label>
            <label style={{ ...labelStyle, gridColumn: "1 / -1" }}>Description<textarea value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} required style={{ ...inputStyle, minHeight: 78 }} /></label>
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10 }}>
              <button style={primaryButton}>{editingId ? "Update Product" : "Add Product"}</button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyProduct); }} style={secondaryButton}>Cancel</button>}
            </div>
          </form>
        </section>

        {isSuperadmin && (
          <section style={panelStyle}>
            <h3 style={sectionTitle}>Create Admin Login</h3>
            <form onSubmit={createAdmin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={labelStyle}>Username<input value={adminForm.username} onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })} required style={inputStyle} /></label>
              <label style={labelStyle}>Password<input type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} required style={inputStyle} /></label>
              <label style={labelStyle}>Role<select value={adminForm.role} onChange={(e) => setAdminForm({ ...adminForm, role: e.target.value })} style={inputStyle}><option value="company_admin">Company Admin</option><option value="superadmin">Superadmin</option></select></label>
              {adminForm.role === "company_admin" && <label style={labelStyle}>Company<select value={adminForm.companyBrand} onChange={(e) => setAdminForm({ ...adminForm, companyBrand: e.target.value })} style={inputStyle}>{BRANDS.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select></label>}
              <button style={primaryButton}>Create Login</button>
            </form>
          </section>
        )}
      </div>

      <section style={{ ...panelStyle, marginTop: 22 }}>
        <h3 style={sectionTitle}>Products ({products.length})</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {products.map((product) => (
            <div key={product.id} style={cardStyle}>
              <div>
                <strong>{product.name}</strong>
                <p style={{ marginTop: 4, color: "var(--muted)", fontSize: 12 }}>{brandName(product.brand)} · {product.category} · {fmt(product.price)}</p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" onClick={() => { setEditingId(product.id); setForm(productToForm(product)); }} style={secondaryButton}>Edit</button>
                <button type="button" onClick={() => deleteProduct(product.id)} style={dangerButton}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ ...panelStyle, marginTop: 22 }}>
        <h3 style={sectionTitle}>Orders ({orders.length})</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {orders.map((order) => (
            <div key={order.id} style={cardStyle}>
              <span>#{order.id} by {order.username}</span>
              <strong style={{ color: "var(--terracotta)" }}>{fmt(order.total_price)}</strong>
            </div>
          ))}
          {orders.length === 0 && <p style={{ color: "var(--muted)" }}>No matching orders yet.</p>}
        </div>
      </section>

      {isSuperadmin && (
        <section style={{ ...panelStyle, marginTop: 22 }}>
          <h3 style={sectionTitle}>Logins ({users.length})</h3>
          <div style={{ display: "grid", gap: 10 }}>
            {users.map((account) => (
              <div key={account.id} style={cardStyle}>
                <strong>{account.username}</strong>
                <span style={{ color: "var(--muted)" }}>{roleLabels[account.role]} {account.company_brand ? `· ${brandName(account.company_brand)}` : ""}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  marginTop: 6,
  padding: "11px 12px",
  borderRadius: 12,
  border: "1px solid var(--sand)",
  background: "var(--cream)",
  fontSize: 14,
  fontFamily: "'Nunito',sans-serif",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle = {
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 1,
  textTransform: "uppercase",
  color: "var(--muted)",
};

const eyebrow = {
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 2,
  textTransform: "uppercase",
  color: "var(--terracotta)",
  marginBottom: 6,
};

const titleStyle = {
  fontFamily: "'Libre Baskerville',serif",
  fontSize: 32,
  fontWeight: 400,
  marginBottom: 26,
};

const panelStyle = {
  background: "#fff",
  border: "1px solid var(--border)",
  borderRadius: 18,
  padding: 22,
  boxShadow: "var(--shadow-sm)",
};

const cardStyle = {
  background: "#fff",
  border: "1px solid var(--border)",
  borderRadius: 14,
  padding: "14px 16px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 12,
};

const sectionTitle = {
  marginBottom: 16,
  fontSize: 14,
  fontWeight: 800,
  letterSpacing: 1,
  textTransform: "uppercase",
  color: "var(--muted)",
};

const primaryButton = {
  background: "var(--terracotta)",
  color: "#fff",
  border: "none",
  borderRadius: 12,
  padding: "11px 16px",
  cursor: "pointer",
  fontWeight: 800,
  fontFamily: "'Nunito',sans-serif",
};

const secondaryButton = {
  background: "var(--warm)",
  color: "var(--ink)",
  border: "1px solid var(--sand)",
  borderRadius: 12,
  padding: "9px 14px",
  cursor: "pointer",
  fontWeight: 800,
  fontFamily: "'Nunito',sans-serif",
};

const dangerButton = {
  background: "#FFF0EC",
  color: "var(--terra-dark)",
  border: "1px solid #F4C4B4",
  borderRadius: 12,
  padding: "9px 14px",
  cursor: "pointer",
  fontWeight: 800,
  fontFamily: "'Nunito',sans-serif",
};
