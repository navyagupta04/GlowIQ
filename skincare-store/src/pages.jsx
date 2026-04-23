import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:3001/api';

export function Auth({ type, onAuthSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (type === 'register') {
        // Register first
        const regRes = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) throw new Error(regData.error);
      }

      // Login (works for both login flow and post-register auto-login)
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem('token', data.token);
      if (onAuthSuccess) onAuthSuccess(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420, background: '#fff', borderRadius: 24, boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#1E1A16 0%,#3D2E20 100%)', padding: '36px 40px 28px' }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>{type === 'login' ? '👋' : '🌿'}</div>
          <h2 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 26, fontWeight: 400, color: '#fff', marginBottom: 6 }}>
            {type === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,.45)', fontWeight: 300 }}>
            {type === 'login'
              ? 'Sign in to see your orders and skin analysis'
              : 'Join GLOWIQ — free AI skin analysis included'}
          </p>
        </div>

        {/* Form */}
        <div style={{ padding: '28px 40px 36px' }}>
          {error && (
            <div style={{ background: '#FFF0EC', border: '1px solid #F4C4B4', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 13, color: 'var(--terra-dark)', fontWeight: 500 }}>
              ⚠️ {error}
            </div>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Username</label>
              <input
                placeholder="e.g. skincareglow"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--sand)', background: 'var(--cream)', fontSize: 14, fontFamily: "'Nunito',sans-serif", outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)', display: 'block', marginBottom: 6 }}>Password</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--sand)', background: 'var(--cream)', fontSize: 14, fontFamily: "'Nunito',sans-serif", outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: 6, padding: '14px', background: loading ? '#C0B4AD' : 'var(--terracotta)', color: '#fff', border: 'none', borderRadius: 12, cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 14, fontFamily: "'Nunito',sans-serif", letterSpacing: 0.5, transition: 'background .2s' }}
            >
              {loading ? '⏳ Please wait…' : type === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>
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
    fetch(`${API_URL}/orders`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setOrders(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  return (
    <div style={{ padding: '40px', maxWidth: 860, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--terracotta)', marginBottom: 6 }}>
          {user ? `Logged in as ${user.username}` : 'My Account'}
        </p>
        <h1 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 32, fontWeight: 400, marginBottom: 6 }}>
          {user ? `${user.username}'s Orders` : 'Your Orders'}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--muted)' }}>
          {orders.length} order{orders.length !== 1 ? 's' : ''} placed
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)' }}>
          <div style={{ width: 36, height: 36, border: '3px solid var(--terra-light)', borderTopColor: 'var(--terracotta)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <p>Loading your orders…</p>
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--light-text)' }}>
          <div style={{ fontSize: 52, marginBottom: 14, opacity: 0.3 }}>📦</div>
          <p style={{ fontSize: 16, marginBottom: 6 }}>No orders yet</p>
          <p style={{ fontSize: 13 }}>Browse the shop and place your first order!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map(o => (
            <div key={o.id} style={{ background: '#fff', padding: '20px 24px', borderRadius: 16, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--terra-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>📦</div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>Order #{o.id}</p>
                  <p style={{ fontSize: 12, color: 'var(--muted)' }}>{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 20, color: 'var(--terracotta)', fontWeight: 700, fontFamily: "'Libre Baskerville',serif" }}>{fmt(o.total_price)}</p>
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--forest)', background: 'var(--forest-light)', padding: '2px 8px', borderRadius: 10 }}>Delivered</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminPanel({ token, fmt }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/admin/orders`, { headers: { 'Authorization': `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { if (!data.error) setOrders(data); });
  }, [token]);

  return (
    <div style={{ padding: 40, maxWidth: 1000, margin: '0 auto' }}>
      <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--terracotta)', marginBottom: 6 }}>Admin</p>
      <h1 style={{ fontFamily: "'Libre Baskerville',serif", fontSize: 32, fontWeight: 400, marginBottom: 28 }}>Dashboard</h1>
      <h3 style={{ marginBottom: 16, fontSize: 14, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)' }}>All Orders ({orders.length})</h3>
      <div style={{ background: '#fff', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: 'var(--warm)', textAlign: 'left' }}>
            <tr>
              <th style={{ padding: '14px 20px', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)' }}>Order ID</th>
              <th style={{ padding: '14px 20px', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)' }}>User</th>
              <th style={{ padding: '14px 20px', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)' }}>Date</th>
              <th style={{ padding: '14px 20px', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'var(--muted)' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '14px 20px', fontWeight: 700 }}>#{o.id}</td>
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,var(--terracotta),var(--terra-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>
                      {o.username.charAt(0).toUpperCase()}
                    </div>
                    {o.username}
                  </div>
                </td>
                <td style={{ padding: '14px 20px', color: 'var(--muted)', fontSize: 13 }}>{new Date(o.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                <td style={{ padding: '14px 20px', fontWeight: 700, color: 'var(--terracotta)' }}>{fmt(o.total_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
