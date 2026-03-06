import { useState, useEffect, useMemo, useRef } from 'react';
import { getAllCustomers, createCustomer, deleteCustomer } from '../api/customerApi';
import Navbar from '../components/Navbar';

/* ── helpers ── */
const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

const AVATAR_COLORS = [
  ['#3B9E8C','#C5EBE5'], ['#E8725A','#FDF0ED'], ['#D4924A','#FDF4E7'],
  ['#6B8F71','#EEF4EF'], ['#4A90B8','#EBF4FA'], ['#9B72B0','#F3EDF7'],
  ['#C45E7A','#FBF0F3'], ['#5B8BC9','#EDF3FB'],
];
const avatarColor = (i) => AVATAR_COLORS[i % AVATAR_COLORS.length];

function Toast({ msg, type, onClose }) {
  useEffect(() => { if (msg) { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); } }, [msg]);
  if (!msg) return null;
  return <div className={`toast toast-${type}`}>{type === 'success' ? '✓' : '⚠'} {msg}</div>;
}

const CustomersPage = () => {
  const [customers, setCustomers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [name, setName]             = useState('');
  const [email, setEmail]           = useState('');
  const [search, setSearch]         = useState('');
  const [sortBy, setSortBy]         = useState('name');
  const [formOpen, setFormOpen]     = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast]           = useState({ msg: '', type: 'success' });
  const nameRef = useRef();

  const notify = (msg, type = 'success') => setToast({ msg, type });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await getAllCustomers();
      setCustomers(data || []);
      setError(null);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchCustomers(); }, []);

const handleAdd = async (e) => {
    e.preventDefault();
    
    // 1. Create the temporary customer for the UI
    const temp = { id: `tmp-${Date.now()}`, name: name.trim(), email: email.trim() };
    
    // 2. Instantly update the UI so it feels lightning fast
    setCustomers(p => [temp, ...p]);
    setName(''); 
    setEmail(''); 
    setFormOpen(false);
    
    try {
      // 3. Send ONLY the real data to the API (don't send the "tmp-" id!)
      await createCustomer({ name: temp.name, email: temp.email });
      
      // 4. BULLETPROOF FIX: Re-fetch the clean, official data directly from the database
      await fetchCustomers();
      
      notify(`${temp.name} added successfully!`);
    } catch (err) {
      // 5. If it fails, remove the temporary customer
      setCustomers(p => p.filter(c => c.id !== temp.id));
      notify('Failed to add customer', 'error');
    }
  };
  const handleDelete = async (id) => {
    setDeletingId(id);
    const backup = customers;
    setCustomers(p => p.filter(c => c.id !== id));
    try {
      await deleteCustomer(id);
      notify('Customer removed.');
    } catch (err) {
      setCustomers(backup);
      notify('Delete failed', 'error');
    } finally { setDeletingId(null); }
  };

  const displayed = useMemo(() => {
    const q = search.toLowerCase();
    return customers
      .filter(c => c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q))
      .sort((a, b) => (a[sortBy] || '').localeCompare(b[sortBy] || ''));
  }, [customers, search, sortBy]);

  return (
    <>
      <style>{CSS}</style>
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: '' })} />
      <div className="cp-page">
        <Navbar />
        <div className="cp-body">

          {/* ── PAGE HEADER ── */}
          <div className="cp-header">
            <div>
              <p className="cp-breadcrumb">Dashboard · <strong>Customers</strong></p>
              <h1 className="cp-title">Customer Management</h1>
              <p className="cp-sub">Track and organise your customer base with ease.</p>
            </div>
            <button className="btn-teal" onClick={() => { setFormOpen(v => !v); setTimeout(() => nameRef.current?.focus(), 80); }}>
              {formOpen
                ? <><span>✕</span> Cancel</>
                : <><span>+</span> Add Customer</>}
            </button>
          </div>

          {/* ── STATS ── */}
          <div className="cp-stats">
            <div className="stat" style={{ '--c':'var(--teal)', '--bg':'var(--teal-lt)', '--br':'var(--teal-md)' }}>
              <span className="stat-n">{customers.length}</span>
              <span className="stat-l">Total</span>
            </div>
            <div className="stat" style={{ '--c':'var(--sky)', '--bg':'var(--sky-lt)', '--br':'#C8E4F3' }}>
              <span className="stat-n">{displayed.length}</span>
              <span className="stat-l">Showing</span>
            </div>
            <div className="stat" style={{ '--c':'var(--sage)', '--bg':'var(--sage-lt)', '--br':'#C5DBC8' }}>
              <span className="stat-n">{customers.filter(c => !String(c.id).startsWith('tmp')).length}</span>
              <span className="stat-l">Confirmed</span>
            </div>
            <div className="stat" style={{ '--c':'var(--amber)', '--bg':'var(--amber-lt)', '--br':'#F0D4A8' }}>
              <span className="stat-n">{customers.filter(c => String(c.id).startsWith('tmp')).length}</span>
              <span className="stat-l">Pending</span>
            </div>
          </div>

          {/* ── ERROR ── */}
          {error && (
            <div className="error-bar">
              <span>⚠ {error}</span>
              <button onClick={() => setError(null)}>✕</button>
            </div>
          )}

          {/* ── FORM ── */}
          {formOpen && (
            <div className="cp-form-card">
              <h3 className="form-heading">
                <span className="form-dot" />
                New Customer
              </h3>
              <form className="form-row" onSubmit={handleAdd}>
                <div className="field">
                  <label>Full Name</label>
                  <input ref={nameRef} placeholder="e.g. Sarah Johnson"
                    value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="field">
                  <label>Email Address</label>
                  <input type="email" placeholder="sarah@company.com"
                    value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <button className="btn-submit" type="submit">Save Customer →</button>
              </form>
            </div>
          )}

          {/* ── TOOLBAR ── */}
          <div className="cp-toolbar">
            <div className="search-box">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-lt)" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input placeholder="Search name or email…"
                value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button className="clear-x" onClick={() => setSearch('')}>✕</button>}
            </div>
            <div className="sort-pills">
              <span className="sort-label">Sort</span>
              {['name','email'].map(s => (
                <button key={s} className={`pill ${sortBy === s ? 'pill-active' : ''}`}
                  onClick={() => setSortBy(s)}>{s}</button>
              ))}
            </div>
          </div>

          {/* ── TABLE ── */}
          {loading ? (
            <div className="cp-loader"><div className="spin" /><span>Loading customers…</span></div>
          ) : displayed.length === 0 ? (
            <div className="cp-empty">
              <div className="empty-icon">🔍</div>
              <p>{search ? 'No results for your search.' : 'No customers yet — add your first!'}</p>
            </div>
          ) : (
            <div className="cp-table">
              <div className="t-head">
                <span>Customer</span>
                <span>Email</span>
                <span>ID</span>
                <span></span>
              </div>
              {displayed.map((c, i) => {
                const [fg, bg] = avatarColor(i);
                const isPending = String(c.id).startsWith('tmp');
                return (
                  <div key={c.id} className={`t-row ${isPending ? 'row-dim' : ''}`} style={{ '--i': i }}>
                    <div className="cell-user">
                      <div className="avatar" style={{ background: bg, color: fg }}>
                        {initials(c.name)}
                      </div>
                      <div>
                        <div className="user-name">{c.name}</div>
                        {isPending && <span className="saving-pill">Saving…</span>}
                      </div>
                    </div>
                    <span className="cell-email">{c.email}</span>
                    <span className="cell-id">#{String(c.id).slice(-5)}</span>
                    <button className="btn-remove"
                      disabled={deletingId === c.id || isPending}
                      onClick={() => handleDelete(c.id)}>
                      {deletingId === c.id ? '…' : 'Remove'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <p className="cp-foot">{displayed.length} customer{displayed.length !== 1 ? 's' : ''} displayed</p>
        </div>
      </div>
    </>
  );
};

const CSS = `
  .cp-page { min-height: 100vh; background: var(--cream); }
  .cp-body { max-width: 1100px; margin: 0 auto; padding: 40px 32px 80px; }

  /* header */
  .cp-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 28px; flex-wrap: wrap; gap: 16px; }
  .cp-breadcrumb { font-size: 12px; color: var(--text-lt); margin-bottom: 6px; }
  .cp-breadcrumb strong { color: var(--teal); }
  .cp-title { font-family: 'Libre Baskerville', serif; font-size: 2.2rem; color: var(--text); line-height: 1.1; }
  .cp-sub { font-size: 14px; color: var(--text-md); margin-top: 5px; }

  .btn-teal {
    display: flex; align-items: center; gap: 7px;
    background: var(--teal); color: white;
    border: none; border-radius: var(--r); padding: 11px 22px;
    font-size: 14px; font-weight: 600;
    box-shadow: 0 4px 14px rgba(59,158,140,.3);
    transition: all .2s;
  }
  .btn-teal:hover { background: var(--teal-dk); transform: translateY(-1px); box-shadow: 0 6px 20px rgba(59,158,140,.35); }
  .btn-teal span { font-size: 17px; line-height: 1; }

  /* stats */
  .cp-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-bottom: 28px; }
  .stat {
    background: var(--bg, var(--white)); border: 1.5px solid var(--br, var(--border));
    border-radius: var(--r-lg); padding: 20px 22px;
    background-color: var(--bg);
    transition: transform .2s, box-shadow .2s;
  }
  .stat:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
  .stat-n { display: block; font-family: 'Libre Baskerville', serif; font-size: 2.1rem; color: var(--c); line-height: 1; }
  .stat-l { display: block; font-size: 11px; font-weight: 700; color: var(--text-lt); text-transform: uppercase; letter-spacing: .07em; margin-top: 4px; }

  /* error */
  .error-bar { background: #FEF5F5; border: 1.5px solid #FBCECE; color: #C53030; border-radius: var(--r); padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; font-size: 14px; margin-bottom: 20px; }
  .error-bar button { background: none; border: none; color: #C53030; cursor: pointer; }

  /* form */
  .cp-form-card {
    background: var(--white); border: 1.5px solid var(--border);
    border-radius: var(--r-lg); padding: 26px 28px; margin-bottom: 22px;
    box-shadow: var(--shadow);
    animation: slideDown .22s ease;
  }
  @keyframes slideDown { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:none; } }
  .form-heading { display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 600; margin-bottom: 18px; color: var(--text); }
  .form-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--teal); }
  .form-row { display: flex; gap: 14px; align-items: flex-end; flex-wrap: wrap; }
  .field { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 180px; }
  .field label { font-size: 11px; font-weight: 700; color: var(--text-lt); text-transform: uppercase; letter-spacing: .07em; }
  .field input {
    border: 1.5px solid var(--border); border-radius: var(--r-sm);
    padding: 10px 14px; font-size: 14px; color: var(--text);
    background: var(--cream); transition: all .2s;
  }
  .field input:focus { outline: none; border-color: var(--teal); background: var(--white); box-shadow: 0 0 0 3px var(--teal-lt); }
  .field input::placeholder { color: var(--border2); }
  .btn-submit {
    background: var(--teal); color: white; border: none;
    border-radius: var(--r-sm); padding: 10px 22px;
    font-size: 14px; font-weight: 600;
    box-shadow: 0 4px 12px rgba(59,158,140,.25);
    transition: all .2s; white-space: nowrap;
  }
  .btn-submit:hover { background: var(--teal-dk); transform: translateY(-1px); }

  /* toolbar */
  .cp-toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 18px; flex-wrap: wrap; }
  .search-box {
    display: flex; align-items: center; gap: 8px;
    background: var(--white); border: 1.5px solid var(--border);
    border-radius: 30px; padding: 9px 16px;
    flex: 1; max-width: 360px; transition: all .2s;
  }
  .search-box:focus-within { border-color: var(--teal); box-shadow: 0 0 0 3px var(--teal-lt); }
  .search-box input { flex:1; border:none; outline:none; font-size:14px; color:var(--text); background:transparent; }
  .search-box input::placeholder { color: var(--border2); }
  .clear-x { background:none; border:none; color:var(--text-lt); font-size:13px; }
  .clear-x:hover { color:var(--text); }
  .sort-pills { display:flex; align-items:center; gap:6px; }
  .sort-label { font-size:12px; font-weight:700; color:var(--text-lt); text-transform:uppercase; letter-spacing:.06em; }
  .pill {
    background: var(--white); border: 1.5px solid var(--border);
    border-radius: 30px; padding: 6px 14px;
    font-size: 13px; font-weight: 600; color: var(--text-md);
    text-transform: capitalize; transition: all .15s;
  }
  .pill:hover:not(.pill-active) { border-color: var(--border2); color: var(--text); }
  .pill-active { background: var(--teal-lt); border-color: var(--teal-md); color: var(--teal); }

  /* table */
  .cp-table { background: var(--white); border: 1.5px solid var(--border); border-radius: var(--r-lg); overflow: hidden; box-shadow: var(--shadow); }
  .t-head {
    display: grid; grid-template-columns: 2.2fr 2.2fr 1fr 1.1fr;
    padding: 12px 24px;
    background: var(--sand);
    border-bottom: 1.5px solid var(--border);
    font-size: 11px; font-weight: 700; color: var(--text-lt);
    text-transform: uppercase; letter-spacing: .07em;
  }
  .t-row {
    display: grid; grid-template-columns: 2.2fr 2.2fr 1fr 1.1fr;
    padding: 14px 24px; align-items: center;
    border-bottom: 1px solid var(--border);
    animation: fadeUp .3s ease both;
    animation-delay: calc(var(--i) * 30ms);
    transition: background .15s;
  }
  .t-row:last-child { border-bottom: none; }
  .t-row:hover { background: var(--cream); }
  .t-row.row-dim { opacity: .5; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }

  .cell-user { display:flex; align-items:center; gap:12px; }
  .avatar {
    width: 38px; height: 38px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; flex-shrink: 0;
  }
  .user-name { font-size:14px; font-weight:600; color:var(--text); }
  .saving-pill { font-size:10px; background:var(--amber-lt); color:var(--amber); padding:2px 7px; border-radius:20px; font-weight:700; border: 1px solid #F0D4A8; }
  .cell-email { font-size:13px; color:var(--text-md); }
  .cell-id { font-size:12px; color:var(--text-lt); font-family:monospace; }

  .btn-remove {
    justify-self: start;
    background: var(--coral-lt); border: 1.5px solid #F5C4BB;
    color: var(--coral); border-radius: var(--r-sm);
    padding: 6px 14px; font-size: 12px; font-weight: 700;
    transition: all .15s;
  }
  .btn-remove:hover:not(:disabled) { background: var(--coral); color: white; border-color: var(--coral); }
  .btn-remove:disabled { opacity:.4; cursor:not-allowed; }

  /* loader / empty */
  .cp-loader { display:flex; flex-direction:column; align-items:center; gap:14px; padding:70px; color:var(--text-lt); }
  .spin { width:32px; height:32px; border:3px solid var(--border); border-top-color:var(--teal); border-radius:50%; animation: spin .65s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .cp-empty { text-align:center; padding:70px 20px; color:var(--text-lt); }
  .empty-icon { font-size:40px; margin-bottom:12px; }
  .cp-empty p { font-size:15px; font-weight:500; }

  .cp-foot { text-align:right; font-size:12px; color:var(--text-lt); margin-top:12px; font-weight:600; }

  /* toast */
  .toast {
    position:fixed; bottom:28px; right:28px; z-index:9999;
    padding:13px 20px; border-radius:var(--r); font-size:14px; font-weight:600;
    animation: toastIn .25s ease; box-shadow: var(--shadow-md);
  }
  .toast-success { background:var(--white); color:var(--teal); border:1.5px solid var(--teal-md); }
  .toast-error   { background:var(--white); color:var(--coral); border:1.5px solid #F5C4BB; }
  @keyframes toastIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }

  @media (max-width: 768px) {
    .cp-body { padding: 24px 16px; }
    .cp-stats { grid-template-columns: repeat(2,1fr); }
    .t-head { display:none; }
    .t-row { grid-template-columns:1fr 1fr; gap:8px; }
    .cell-id { display:none; }
  }
`;

export default CustomersPage;