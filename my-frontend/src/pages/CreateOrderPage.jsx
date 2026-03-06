import { useState, useEffect, useMemo } from 'react';
import { getAllOrders, createOrder } from '../api/orderApi';
import { getAllCustomers } from '../api/customerApi';
import { getAllProducts } from '../api/productApi';
import Navbar from '../components/Navbar';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const CHART_COLORS = ['#3B9E8C','#E8725A','#4A90B8','#D4924A','#6B8F71','#9B72B0'];

/* custom tooltip */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#fff', border:'1.5px solid #E8E4DC', borderRadius:10, padding:'10px 14px', fontSize:13, fontFamily:'Sora,sans-serif', boxShadow:'0 4px 16px rgba(44,42,38,.1)' }}>
      {label && <p style={{ fontWeight:700, color:'#2C2A26', marginBottom:4 }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color:p.color, fontWeight:600 }}>{p.name}: {typeof p.value === 'number' ? `$${p.value.toFixed(2)}` : p.value}</p>
      ))}
    </div>
  );
};

const OrdersPage = () => {
  const [orders, setOrders]         = useState([]);
  const [customers, setCustomers]   = useState([]);
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [selCustomer, setSelCust]   = useState('');
  const [selProducts, setSelProds]  = useState([]);
  const [placing, setPlacing]       = useState(false);
  const [toast, setToast]           = useState({ msg:'', type:'success' });
  const [activeTab, setActiveTab]   = useState('create'); // 'create' | 'history' | 'analytics'

  const notify = (msg, type = 'success') => setToast({ msg, type });
  useEffect(() => { if (toast.msg) { const t = setTimeout(() => setToast({ msg:'' }), 3000); return () => clearTimeout(t); } }, [toast.msg]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [o, c, p] = await Promise.all([getAllOrders(), getAllCustomers(), getAllProducts()]);
        setOrders(Array.isArray(o) ? o : []);
        setCustomers(Array.isArray(c) ? c : []);
        setProducts(Array.isArray(p) ? p : []);
        setError(null);
      } catch (err) { setError('Failed to load data: ' + err.message); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const toggleProduct = (id) =>
    setSelProds(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!selCustomer) return notify('Select a customer first.', 'error');
    if (!selProducts.length) return notify('Select at least one product.', 'error');
    setPlacing(true);
    try {
      const order = await createOrder({ customerId: selCustomer, productIds: selProducts });
      setOrders(p => [order, ...p]);
      setSelCust(''); setSelProds([]);
      notify('Order placed successfully!');
      setActiveTab('history');
    } catch (err) { notify('Failed to place order.', 'error'); }
    finally { setPlacing(false); }
  };

  const custName = (id) => customers.find(c => String(c.id) === String(id))?.name || 'Unknown';

  const orderTotal = useMemo(() =>
    selProducts.reduce((s, id) => s + (products.find(p => p.id === id)?.price || 0), 0)
  , [selProducts, products]);

  const totalRevenue = useMemo(() =>
    orders.reduce((s, o) => s + (o.productIds || []).reduce((is, id) => is + (products.find(p => p.id === id)?.price || 0), 0), 0)
  , [orders, products]);

  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0;

  const revenueByCustomer = useMemo(() => {
    const map = {};
    orders.forEach(o => {
      const name = custName(o.customerId);
      const val = (o.productIds || []).reduce((s, id) => s + (products.find(p => p.id === id)?.price || 0), 0);
      map[name] = (map[name] || 0) + val;
    });
    return Object.entries(map).map(([name, Revenue]) => ({ name, Revenue }));
  }, [orders, customers, products]);

  const productPopularity = useMemo(() => {
    const map = {};
    orders.forEach(o => (o.productIds || []).forEach(id => {
      const name = products.find(p => p.id === id)?.name || `#${id}`;
      map[name] = (map[name] || 0) + 1;
    }));
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders, products]);

  return (
    <>
      <style>{CSS}</style>
      {toast.msg && <div className={`toast toast-${toast.type}`}>{toast.type === 'success' ? '✓' : '⚠'} {toast.msg}</div>}

      <div className="op-page">
        <Navbar />
        <div className="op-body">

          {/* header */}
          <div className="op-header">
            <div>
              <p className="breadcrumb">Dashboard · <strong>Orders</strong></p>
              <h1 className="op-title">Order Management</h1>
              <p className="op-sub">Create orders, track history, and view analytics.</p>
            </div>
          </div>

          {/* kpi */}
          <div className="op-stats">
            {[
              { label:'Total Orders',   value: orders.length,            c:'var(--teal)',  bg:'var(--teal-lt)',  br:'var(--teal-md)' },
              { label:'Total Revenue',  value: `$${totalRevenue.toFixed(2)}`, c:'var(--sage)',  bg:'var(--sage-lt)',  br:'#C5DBC8' },
              { label:'Avg Order',      value: `$${avgOrderValue.toFixed(2)}`, c:'var(--sky)',   bg:'var(--sky-lt)',   br:'#C8E4F3' },
              { label:'Products',       value: products.length,          c:'var(--amber)', bg:'var(--amber-lt)', br:'#F0D4A8' },
            ].map(s => (
              <div className="stat" key={s.label} style={{ '--c':s.c,'--bg':s.bg,'--br':s.br }}>
                <span className="stat-n">{s.value}</span>
                <span className="stat-l">{s.label}</span>
              </div>
            ))}
          </div>

          {/* error */}
          {error && <div className="error-bar">⚠ {error} <button onClick={() => setError(null)}>✕</button></div>}

          {/* tabs */}
          <div className="tabs">
            {[
              { id:'create',    label:'Create Order', icon:'◇' },
              { id:'history',   label:`History (${orders.length})`, icon:'◉' },
              { id:'analytics', label:'Analytics', icon:'◈' },
            ].map(t => (
              <button key={t.id} className={`tab ${activeTab === t.id ? 'tab-active' : ''}`}
                onClick={() => setActiveTab(t.id)}>
                <span>{t.icon}</span> {t.label}
              </button>
            ))}
          </div>

          {/* ── CREATE ── */}
          {activeTab === 'create' && (
            <div className="panel">
              {loading ? (
                <div className="op-loader"><div className="spin" /><span>Loading…</span></div>
              ) : (
                <form className="order-form" onSubmit={handleOrder}>
                  <div className="of-section">
                    <h3 className="of-label"><span className="of-num">1</span>Select Customer</h3>
                    <select className="of-select" value={selCustomer} onChange={e => setSelCust(e.target.value)}>
                      <option value="">— Choose a customer —</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} · {c.email}</option>
                      ))}
                    </select>
                  </div>

                  <div className="of-section">
                    <h3 className="of-label"><span className="of-num">2</span>Select Products</h3>
                    <div className="product-grid">
                      {products.map((p, i) => {
                        const sel = selProducts.includes(p.id);
                        return (
                          <div key={p.id} className={`prod-card ${sel ? 'prod-sel' : ''}`}
                            onClick={() => toggleProduct(p.id)}>
                            <div className="prod-card-icon" style={{ background:`hsl(${(i*47)%360},60%,92%)`, color:`hsl(${(i*47)%360},55%,40%)` }}>
                              {(p.name||'P')[0].toUpperCase()}
                            </div>
                            <div className="prod-card-info">
                              <span className="prod-card-name">{p.name}</span>
                              <span className="prod-card-price">${(p.price||0).toFixed(2)}</span>
                            </div>
                            {sel && <span className="prod-check">✓</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="of-section">
                    <h3 className="of-label"><span className="of-num">3</span>Review & Place</h3>
                    <div className="order-summary">
                      <div className="summary-row">
                        <span>Items selected</span>
                        <strong>{selProducts.length}</strong>
                      </div>
                      <div className="summary-row summary-total">
                        <span>Order Total</span>
                        <strong>${orderTotal.toFixed(2)}</strong>
                      </div>
                    </div>
                    <button className="btn-place" type="submit" disabled={placing}>
                      {placing ? 'Placing…' : 'Place Order →'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ── HISTORY ── */}
          {activeTab === 'history' && (
            <div className="panel">
              {loading ? (
                <div className="op-loader"><div className="spin" /><span>Loading…</span></div>
              ) : orders.length === 0 ? (
                <div className="op-empty"><div className="empty-icon">📋</div><p>No orders yet.</p></div>
              ) : (
                <div className="order-list">
                  <div className="ol-head">
                    <span>Order ID</span>
                    <span>Customer</span>
                    <span>Items</span>
                    <span>Value</span>
                  </div>
                  {orders.map((o, i) => {
                    const val = (o.productIds || []).reduce((s, id) => s + (products.find(p => p.id === id)?.price || 0), 0);
                    return (
                      <div key={o.id} className="ol-row" style={{ '--i': i }}>
                        <span className="ol-id">#{String(o.id).slice(-6)}</span>
                        <div className="ol-cust">
                          <div className="mini-avatar">{custName(o.customerId)[0]}</div>
                          {custName(o.customerId)}
                        </div>
                        <span className="ol-items">{o.productIds?.length || 0} item{(o.productIds?.length||0) !== 1 ? 's' : ''}</span>
                        <span className="ol-val">
                          <span className="price-badge">${val.toFixed(2)}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── ANALYTICS ── */}
          {activeTab === 'analytics' && (
            <div className="panel">
              {orders.length === 0 ? (
                <div className="op-empty"><div className="empty-icon">📊</div><p>Place some orders to see analytics.</p></div>
              ) : (
                <div className="charts-grid">
                  <div className="chart-card">
                    <h3 className="chart-title">Revenue by Customer</h3>
                    <div style={{ height:280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueByCustomer} margin={{ top:10, right:10, bottom:0, left:0 }}>
                          <XAxis dataKey="name" tick={{ fontSize:12, fontFamily:'Sora', fill:'#9C9488' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize:12, fontFamily:'Sora', fill:'#9C9488' }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="Revenue" fill="var(--teal)" radius={[6,6,0,0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="chart-card">
                    <h3 className="chart-title">Product Popularity</h3>
                    <div style={{ height:280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={productPopularity} cx="50%" cy="50%" outerRadius={90}
                            dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                            labelLine={false}>
                            {productPopularity.map((_, i) => (
                              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                          <Legend wrapperStyle={{ fontSize:12, fontFamily:'Sora' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  );
};

const CSS = `
  .op-page { min-height:100vh; background:var(--cream); }
  .op-body { max-width:1100px; margin:0 auto; padding:40px 32px 80px; }

  .op-header { margin-bottom:28px; }
  .breadcrumb { font-size:12px; color:var(--text-lt); margin-bottom:6px; }
  .breadcrumb strong { color:var(--teal); }
  .op-title { font-family:'Libre Baskerville',serif; font-size:2.2rem; color:var(--text); line-height:1.1; }
  .op-sub { font-size:14px; color:var(--text-md); margin-top:5px; }

  .op-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:28px; }
  .stat { background-color:var(--bg); border:1.5px solid var(--br); border-radius:var(--r-lg); padding:20px 22px; transition:transform .2s,box-shadow .2s; }
  .stat:hover { transform:translateY(-2px); box-shadow:var(--shadow-md); }
  .stat-n { display:block; font-family:'Libre Baskerville',serif; font-size:1.9rem; color:var(--c); line-height:1; }
  .stat-l { display:block; font-size:11px; font-weight:700; color:var(--text-lt); text-transform:uppercase; letter-spacing:.07em; margin-top:4px; }

  .error-bar { background:#FEF5F5; border:1.5px solid #FBCECE; color:#C53030; border-radius:var(--r); padding:12px 16px; display:flex; justify-content:space-between; align-items:center; font-size:14px; margin-bottom:20px; }
  .error-bar button { background:none; border:none; color:#C53030; cursor:pointer; }

  /* tabs */
  .tabs { display:flex; gap:6px; margin-bottom:22px; background:var(--white); border:1.5px solid var(--border); border-radius:var(--r-lg); padding:6px; width:fit-content; }
  .tab { display:flex; align-items:center; gap:6px; padding:9px 18px; border:none; border-radius:var(--r); font-size:14px; font-weight:600; color:var(--text-md); background:transparent; transition:all .18s; }
  .tab:hover { background:var(--sand); color:var(--text); }
  .tab-active { background:var(--teal); color:white; box-shadow:0 4px 12px rgba(59,158,140,.25); }
  .tab span { font-size:12px; }

  /* panel */
  .panel { background:var(--white); border:1.5px solid var(--border); border-radius:var(--r-xl); padding:28px 32px; box-shadow:var(--shadow); }

  /* order form */
  .order-form { display:flex; flex-direction:column; gap:32px; }
  .of-section {}
  .of-label { display:flex; align-items:center; gap:10px; font-size:14px; font-weight:700; color:var(--text); margin-bottom:14px; }
  .of-num { width:26px; height:26px; border-radius:50%; background:var(--teal); color:white; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; flex-shrink:0; }

  .of-select { width:100%; padding:11px 14px; border:1.5px solid var(--border); border-radius:var(--r-sm); font-size:14px; font-family:'Sora',sans-serif; color:var(--text); background:var(--cream); transition:all .2s; appearance:none; }
  .of-select:focus { outline:none; border-color:var(--teal); background:var(--white); box-shadow:0 0 0 3px var(--teal-lt); }

  .product-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:12px; }
  .prod-card { display:flex; align-items:center; gap:12px; padding:14px 16px; border:1.5px solid var(--border); border-radius:var(--r); cursor:pointer; transition:all .18s; position:relative; background:var(--cream); }
  .prod-card:hover { border-color:var(--teal-md); background:var(--teal-lt); }
  .prod-card.prod-sel { border-color:var(--teal); background:var(--teal-lt); box-shadow:0 0 0 3px rgba(59,158,140,.1); }
  .prod-card-icon { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:700; flex-shrink:0; }
  .prod-card-info { display:flex; flex-direction:column; gap:2px; flex:1; }
  .prod-card-name { font-size:13px; font-weight:700; color:var(--text); }
  .prod-card-price { font-size:12px; color:var(--teal); font-weight:600; }
  .prod-check { position:absolute; top:10px; right:10px; width:20px; height:20px; background:var(--teal); color:white; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; }

  .order-summary { background:var(--sand); border:1.5px solid var(--border); border-radius:var(--r); padding:16px 20px; margin-bottom:16px; }
  .summary-row { display:flex; justify-content:space-between; align-items:center; font-size:14px; color:var(--text-md); padding:6px 0; border-bottom:1px solid var(--border); }
  .summary-row:last-child { border-bottom:none; }
  .summary-total { font-size:16px; color:var(--text); }
  .summary-total strong { color:var(--teal); font-family:'Libre Baskerville',serif; font-size:1.4rem; }

  .btn-place { background:var(--teal); color:white; border:none; border-radius:var(--r); padding:13px 28px; font-size:15px; font-weight:700; font-family:'Sora',sans-serif; box-shadow:0 4px 14px rgba(59,158,140,.3); transition:all .2s; }
  .btn-place:hover:not(:disabled) { background:var(--teal-dk); transform:translateY(-1px); box-shadow:0 6px 20px rgba(59,158,140,.35); }
  .btn-place:disabled { opacity:.5; cursor:not-allowed; }

  /* order list */
  .order-list { }
  .ol-head { display:grid; grid-template-columns:1fr 2fr 1fr 1fr; padding:12px 20px; background:var(--sand); border-radius:var(--r-sm); font-size:11px; font-weight:700; color:var(--text-lt); text-transform:uppercase; letter-spacing:.07em; margin-bottom:4px; }
  .ol-row { display:grid; grid-template-columns:1fr 2fr 1fr 1fr; padding:14px 20px; border-bottom:1px solid var(--border); align-items:center; animation:fadeUp .3s ease both; animation-delay:calc(var(--i)*30ms); transition:background .15s; border-radius:var(--r-sm); }
  .ol-row:hover { background:var(--cream); }
  .ol-row:last-child { border-bottom:none; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
  .ol-id { font-size:13px; font-family:monospace; color:var(--text-lt); font-weight:600; }
  .ol-cust { display:flex; align-items:center; gap:9px; font-size:14px; font-weight:600; color:var(--text); }
  .mini-avatar { width:28px; height:28px; border-radius:50%; background:var(--teal-lt); color:var(--teal); border:1.5px solid var(--teal-md); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
  .ol-items { font-size:13px; color:var(--text-md); }
  .price-badge { background:var(--teal-lt); color:var(--teal-dk); border:1px solid var(--teal-md); padding:4px 10px; border-radius:20px; font-size:13px; font-weight:700; }

  /* charts */
  .charts-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(380px,1fr)); gap:24px; }
  .chart-card { background:var(--cream); border:1.5px solid var(--border); border-radius:var(--r-lg); padding:24px; }
  .chart-title { font-size:15px; font-weight:700; color:var(--text); margin-bottom:20px; }

  .op-loader { display:flex; flex-direction:column; align-items:center; gap:14px; padding:70px; color:var(--text-lt); }
  .spin { width:32px; height:32px; border:3px solid var(--border); border-top-color:var(--teal); border-radius:50%; animation:spin .65s linear infinite; }
  @keyframes spin { to{transform:rotate(360deg)} }
  .op-empty { text-align:center; padding:60px 20px; color:var(--text-lt); }
  .empty-icon { font-size:40px; margin-bottom:12px; }
  .op-empty p { font-size:15px; font-weight:500; }

  .toast { position:fixed; bottom:28px; right:28px; z-index:9999; padding:13px 20px; border-radius:var(--r); font-size:14px; font-weight:600; animation:toastIn .25s ease; box-shadow:var(--shadow-md); }
  .toast-success { background:var(--white); color:var(--teal); border:1.5px solid var(--teal-md); }
  .toast-error   { background:var(--white); color:var(--coral); border:1.5px solid #F5C4BB; }
  @keyframes toastIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }

  @media (max-width:900px) {
    .op-stats { grid-template-columns:repeat(2,1fr); }
    .ol-head,.ol-row { grid-template-columns:1fr 2fr 1fr; }
    .ol-val { display:none; }
    .charts-grid { grid-template-columns:1fr; }
  }
  @media (max-width:600px) {
    .op-body { padding:24px 16px; }
    .tabs { flex-direction:column; width:100%; }
    .product-grid { grid-template-columns:1fr 1fr; }
  }
`;

export default OrdersPage;