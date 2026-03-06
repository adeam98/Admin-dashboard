import { useState, useEffect, useMemo } from 'react';
import { getAllProducts, createProduct, deleteProduct } from '../api/productApi';
import Navbar from '../components/Navbar';

const ProductsPage = () => {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [name, setName]           = useState('');
  const [description, setDesc]    = useState('');
  const [price, setPrice]         = useState('');
  const [search, setSearch]       = useState('');
  const [formOpen, setFormOpen]   = useState(false);
  const [deletingId, setDel]      = useState(null);
  const [toast, setToast]         = useState({ msg: '', type: 'success' });

  const notify = (msg, type = 'success') => setToast({ msg, type });
  useEffect(() => { if (toast.msg) { const t = setTimeout(() => setToast({ msg: '' }), 3000); return () => clearTimeout(t); } }, [toast.msg]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getAllProducts();
      setProducts(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchProducts(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const created = await createProduct({ name, description, price: parseFloat(price) });
      setProducts(p => [created, ...p]);
      setName(''); setDesc(''); setPrice(''); setFormOpen(false);
      notify(`"${created.name}" added!`);
    } catch (err) { notify('Failed to add product', 'error'); }
  };

  const handleDelete = async (id) => {
    setDel(id);
    const backup = products;
    setProducts(p => p.filter(x => x.id !== id));
    try { await deleteProduct(id); notify('Product removed.'); }
    catch (err) { setProducts(backup); notify('Delete failed', 'error'); }
    finally { setDel(null); }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter(p => (p.name || '').toLowerCase().includes(q));
  }, [products, search]);

  const totalValue = useMemo(() => products.reduce((s, p) => s + (p.price || 0), 0), [products]);
  const avgPrice   = products.length ? totalValue / products.length : 0;
  const maxPrice   = products.length ? Math.max(...products.map(p => p.price || 0)) : 0;

  return (
    <>
      <style>{CSS}</style>
      {toast.msg && <div className={`toast toast-${toast.type}`}>{toast.type === 'success' ? '✓' : '⚠'} {toast.msg}</div>}
      <div className="pp-page">
        <Navbar />
        <div className="pp-body">

          {/* header */}
          <div className="pp-header">
            <div>
              <p className="breadcrumb">Dashboard · <strong>Products</strong></p>
              <h1 className="pp-title">Product Inventory</h1>
              <p className="pp-sub">Manage your store's product catalogue.</p>
            </div>
            <button className="btn-teal" onClick={() => setFormOpen(v => !v)}>
              {formOpen ? <><span>✕</span> Cancel</> : <><span>+</span> Add Product</>}
            </button>
          </div>

          {/* stats */}
          <div className="pp-stats">
            {[
              { label:'Total Products', value: products.length, c:'var(--teal)', bg:'var(--teal-lt)', br:'var(--teal-md)' },
              { label:'Avg Price',      value: `$${avgPrice.toFixed(2)}`, c:'var(--sky)', bg:'var(--sky-lt)', br:'#C8E4F3' },
              { label:'Total Value',    value: `$${totalValue.toFixed(2)}`, c:'var(--sage)', bg:'var(--sage-lt)', br:'#C5DBC8' },
              { label:'Highest Price',  value: `$${maxPrice.toFixed(2)}`, c:'var(--amber)', bg:'var(--amber-lt)', br:'#F0D4A8' },
            ].map(s => (
              <div className="stat" key={s.label} style={{ '--c':s.c, '--bg':s.bg, '--br':s.br }}>
                <span className="stat-n">{s.value}</span>
                <span className="stat-l">{s.label}</span>
              </div>
            ))}
          </div>

          {/* error */}
          {error && <div className="error-bar">⚠ {error} <button onClick={() => setError(null)}>✕</button></div>}

          {/* form */}
          {formOpen && (
            <div className="pp-form-card">
              <h3 className="form-heading"><span className="form-dot" />New Product</h3>
              <form className="form-grid" onSubmit={handleAdd}>
                <div className="field">
                  <label>Product Name</label>
                  <input placeholder="e.g. Running Shoes" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Description</label>
                  <input placeholder="Short description" value={description} onChange={e => setDesc(e.target.value)} />
                </div>
                <div className="field">
                  <label>Price ($)</label>
                  <input type="number" step="0.01" placeholder="0.00" value={price} onChange={e => setPrice(e.target.value)} required />
                </div>
                <div className="field field-btn">
                  <button className="btn-submit" type="submit">Add Product →</button>
                </div>
              </form>
            </div>
          )}

          {/* toolbar */}
          <div className="pp-toolbar">
            <div className="search-box">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-lt)" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button className="clear-x" onClick={() => setSearch('')}>✕</button>}
            </div>
            <span className="result-count">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {/* table */}
          {loading ? (
            <div className="pp-loader"><div className="spin" /><span>Loading inventory…</span></div>
          ) : filtered.length === 0 ? (
            <div className="pp-empty"><div className="empty-icon">📦</div><p>{search ? 'No results.' : 'No products yet — add your first!'}</p></div>
          ) : (
            <div className="pp-table">
              <div className="t-head">
                <span>Product</span>
                <span>Description</span>
                <span>Price</span>
                <span></span>
              </div>
              {filtered.map((p, i) => (
                <div key={p.id} className="t-row" style={{ '--i': i }}>
                  <div className="cell-product">
                    <div className="prod-icon" style={{ background: `hsl(${(i * 47) % 360}, 60%, 92%)`, color: `hsl(${(i * 47) % 360}, 55%, 40%)` }}>
                      {(p.name || 'P')[0].toUpperCase()}
                    </div>
                    <span className="prod-name">{p.name || 'Unnamed'}</span>
                  </div>
                  <span className="cell-desc">{p.description || '—'}</span>
                  <span className="cell-price">
                    <span className="price-badge">${(p.price || 0).toFixed(2)}</span>
                  </span>
                  <button className="btn-remove"
                    disabled={deletingId === p.id}
                    onClick={() => handleDelete(p.id)}>
                    {deletingId === p.id ? '…' : 'Remove'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

const CSS = `
  .pp-page { min-height:100vh; background:var(--cream); }
  .pp-body { max-width:1100px; margin:0 auto; padding:40px 32px 80px; }

  .pp-header { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:28px; flex-wrap:wrap; gap:16px; }
  .breadcrumb { font-size:12px; color:var(--text-lt); margin-bottom:6px; }
  .breadcrumb strong { color:var(--teal); }
  .pp-title { font-family:'Libre Baskerville',serif; font-size:2.2rem; color:var(--text); line-height:1.1; }
  .pp-sub { font-size:14px; color:var(--text-md); margin-top:5px; }

  .btn-teal { display:flex; align-items:center; gap:7px; background:var(--teal); color:white; border:none; border-radius:var(--r); padding:11px 22px; font-size:14px; font-weight:600; box-shadow:0 4px 14px rgba(59,158,140,.3); transition:all .2s; }
  .btn-teal:hover { background:var(--teal-dk); transform:translateY(-1px); }
  .btn-teal span { font-size:17px; line-height:1; }

  .pp-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:28px; }
  .stat { background-color:var(--bg); border:1.5px solid var(--br); border-radius:var(--r-lg); padding:20px 22px; transition:transform .2s,box-shadow .2s; }
  .stat:hover { transform:translateY(-2px); box-shadow:var(--shadow-md); }
  .stat-n { display:block; font-family:'Libre Baskerville',serif; font-size:1.9rem; color:var(--c); line-height:1; }
  .stat-l { display:block; font-size:11px; font-weight:700; color:var(--text-lt); text-transform:uppercase; letter-spacing:.07em; margin-top:4px; }

  .error-bar { background:#FEF5F5; border:1.5px solid #FBCECE; color:#C53030; border-radius:var(--r); padding:12px 16px; display:flex; justify-content:space-between; align-items:center; font-size:14px; margin-bottom:20px; }
  .error-bar button { background:none; border:none; color:#C53030; cursor:pointer; }

  .pp-form-card { background:var(--white); border:1.5px solid var(--border); border-radius:var(--r-lg); padding:26px 28px; margin-bottom:22px; box-shadow:var(--shadow); animation:slideDown .22s ease; }
  @keyframes slideDown { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:none} }
  .form-heading { display:flex; align-items:center; gap:10px; font-size:15px; font-weight:600; margin-bottom:18px; color:var(--text); }
  .form-dot { width:10px; height:10px; border-radius:50%; background:var(--teal); }
  .form-grid { display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:14px; align-items:end; }
  .field { display:flex; flex-direction:column; gap:6px; }
  .field label { font-size:11px; font-weight:700; color:var(--text-lt); text-transform:uppercase; letter-spacing:.07em; }
  .field input { border:1.5px solid var(--border); border-radius:var(--r-sm); padding:10px 14px; font-size:14px; color:var(--text); background:var(--cream); transition:all .2s; }
  .field input:focus { outline:none; border-color:var(--teal); background:var(--white); box-shadow:0 0 0 3px var(--teal-lt); }
  .field input::placeholder { color:var(--border2); }
  .btn-submit { background:var(--teal); color:white; border:none; border-radius:var(--r-sm); padding:10px 22px; font-size:14px; font-weight:600; box-shadow:0 4px 12px rgba(59,158,140,.25); transition:all .2s; white-space:nowrap; }
  .btn-submit:hover { background:var(--teal-dk); transform:translateY(-1px); }

  .pp-toolbar { display:flex; gap:14px; align-items:center; margin-bottom:18px; flex-wrap:wrap; }
  .search-box { display:flex; align-items:center; gap:8px; background:var(--white); border:1.5px solid var(--border); border-radius:30px; padding:9px 16px; flex:1; max-width:360px; transition:all .2s; }
  .search-box:focus-within { border-color:var(--teal); box-shadow:0 0 0 3px var(--teal-lt); }
  .search-box input { flex:1; border:none; outline:none; font-size:14px; color:var(--text); background:transparent; }
  .search-box input::placeholder { color:var(--border2); }
  .clear-x { background:none; border:none; color:var(--text-lt); font-size:13px; cursor:pointer; }
  .result-count { font-size:13px; font-weight:600; color:var(--text-lt); }

  .pp-table { background:var(--white); border:1.5px solid var(--border); border-radius:var(--r-lg); overflow:hidden; box-shadow:var(--shadow); }
  .t-head { display:grid; grid-template-columns:2fr 2.5fr 1fr 1fr; padding:12px 24px; background:var(--sand); border-bottom:1.5px solid var(--border); font-size:11px; font-weight:700; color:var(--text-lt); text-transform:uppercase; letter-spacing:.07em; }
  .t-row { display:grid; grid-template-columns:2fr 2.5fr 1fr 1fr; padding:14px 24px; align-items:center; border-bottom:1px solid var(--border); animation:fadeUp .3s ease both; animation-delay:calc(var(--i)*30ms); transition:background .15s; }
  .t-row:last-child { border-bottom:none; }
  .t-row:hover { background:var(--cream); }
  @keyframes fadeUp { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }

  .cell-product { display:flex; align-items:center; gap:11px; }
  .prod-icon { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:700; flex-shrink:0; }
  .prod-name { font-size:14px; font-weight:600; color:var(--text); }
  .cell-desc { font-size:13px; color:var(--text-md); }
  .cell-price {}
  .price-badge { background:var(--teal-lt); color:var(--teal-dk); border:1px solid var(--teal-md); padding:4px 10px; border-radius:20px; font-size:13px; font-weight:700; }
  .btn-remove { justify-self:start; background:var(--coral-lt); border:1.5px solid #F5C4BB; color:var(--coral); border-radius:var(--r-sm); padding:6px 14px; font-size:12px; font-weight:700; transition:all .15s; }
  .btn-remove:hover:not(:disabled) { background:var(--coral); color:white; border-color:var(--coral); }
  .btn-remove:disabled { opacity:.4; cursor:not-allowed; }

  .pp-loader { display:flex; flex-direction:column; align-items:center; gap:14px; padding:70px; color:var(--text-lt); }
  .spin { width:32px; height:32px; border:3px solid var(--border); border-top-color:var(--teal); border-radius:50%; animation:spin .65s linear infinite; }
  @keyframes spin { to{transform:rotate(360deg)} }
  .pp-empty { text-align:center; padding:70px 20px; color:var(--text-lt); }
  .empty-icon { font-size:40px; margin-bottom:12px; }
  .pp-empty p { font-size:15px; font-weight:500; }

  .toast { position:fixed; bottom:28px; right:28px; z-index:9999; padding:13px 20px; border-radius:var(--r); font-size:14px; font-weight:600; animation:toastIn .25s ease; box-shadow:var(--shadow-md); }
  .toast-success { background:var(--white); color:var(--teal); border:1.5px solid var(--teal-md); }
  .toast-error   { background:var(--white); color:var(--coral); border:1.5px solid #F5C4BB; }
  @keyframes toastIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }

  @media (max-width:900px) {
    .form-grid { grid-template-columns:1fr 1fr; }
    .pp-stats { grid-template-columns:repeat(2,1fr); }
    .t-head,.t-row { grid-template-columns:1.5fr 1fr 1fr; }
    .cell-desc { display:none; }
  }
  @media (max-width:600px) {
    .pp-body { padding:24px 16px; }
    .t-head { display:none; }
    .t-row { grid-template-columns:1fr 1fr; gap:8px; }
  }
`;

export default ProductsPage;