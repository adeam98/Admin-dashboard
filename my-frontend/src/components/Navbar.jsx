import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

const Navbar = () => {
  const location = useLocation();
  const [hovered, setHovered] = useState(null);

  const links = [
    { name: 'Customers', path: '/',         icon: '◉' },
    { name: 'Products',  path: '/products', icon: '◈' },
    { name: 'Orders',    path: '/orders',   icon: '◇' },
  ];

  return (
    <>
      <style>{CSS}</style>
      <header className="navbar">
        <div className="nav-inner">

          {/* Brand */}
          <div className="brand">
            <div className="brand-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M3 6h18M3 12h18M3 18h18" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="brand-name">MicroStore</span>
            <span className="brand-tag">Admin</span>
          </div>

          {/* Links */}
          <nav className="nav-links">
            {links.map(link => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onMouseEnter={() => setHovered(link.name)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span className="nav-icon">{link.icon}</span>
                  {link.name}
                  {isActive && <span className="active-bar" />}
                </Link>
              );
            })}
          </nav>

          {/* Right */}
          <div className="nav-right">
            <div className="notif-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              <span className="notif-dot" />
            </div>
            <div className="user-chip">
              <div className="user-avatar">AD</div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Super Admin</span>
              </div>
            </div>
          </div>

        </div>
      </header>
    </>
  );
};

const CSS = `
  .navbar {
    position: sticky; top: 0; z-index: 200;
    background: var(--white);
    border-bottom: 1.5px solid var(--border);
    box-shadow: var(--shadow-sm);
  }

  .nav-inner {
    max-width: 1200px; margin: 0 auto;
    padding: 0 32px; height: 64px;
    display: flex; align-items: center; gap: 32px;
  }

  /* brand */
  .brand { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .brand-mark {
    width: 36px; height: 36px; border-radius: 10px;
    background: var(--teal);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 12px rgba(59,158,140,.3);
  }
  .brand-name {
    font-family: 'Libre Baskerville', serif;
    font-size: 16px; font-weight: 700; color: var(--text);
    letter-spacing: -.01em;
  }
  .brand-tag {
    font-size: 10px; font-weight: 600; color: var(--teal);
    background: var(--teal-lt); border: 1px solid var(--teal-md);
    padding: 2px 7px; border-radius: 20px; letter-spacing: .04em;
    text-transform: uppercase;
  }

  /* links */
  .nav-links { display: flex; gap: 4px; flex: 1; }
  .nav-link {
    position: relative;
    display: flex; align-items: center; gap: 6px;
    padding: 8px 16px; border-radius: var(--r-sm);
    font-size: 14px; font-weight: 500; color: var(--text-md);
    transition: all .18s ease;
  }
  .nav-link:hover { background: var(--sand); color: var(--text); }
  .nav-link.active { color: var(--teal); background: var(--teal-lt); font-weight: 600; }
  .nav-icon { font-size: 13px; opacity: .6; }
  .nav-link.active .nav-icon { opacity: 1; }
  .active-bar {
    position: absolute; bottom: -17px; left: 50%;
    transform: translateX(-50%);
    width: 28px; height: 2.5px;
    background: var(--teal); border-radius: 2px;
  }

  /* right */
  .nav-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }

  .notif-btn {
    position: relative; width: 36px; height: 36px;
    border-radius: var(--r-sm); border: 1.5px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    color: var(--text-md); cursor: pointer;
    transition: all .18s;
  }
  .notif-btn:hover { border-color: var(--teal); color: var(--teal); background: var(--teal-lt); }
  .notif-dot {
    position: absolute; top: 7px; right: 7px;
    width: 7px; height: 7px; border-radius: 50%;
    background: var(--coral); border: 1.5px solid white;
  }

  .user-chip {
    display: flex; align-items: center; gap: 9px;
    padding: 5px 12px 5px 5px;
    border: 1.5px solid var(--border); border-radius: 30px;
    cursor: pointer; transition: all .18s;
  }
  .user-chip:hover { border-color: var(--teal-md); background: var(--teal-lt); }

  .user-avatar {
    width: 30px; height: 30px; border-radius: 50%;
    background: linear-gradient(135deg, var(--teal), #5BC4B0);
    color: white; font-size: 11px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }
  .user-info { display: flex; flex-direction: column; line-height: 1.2; }
  .user-name  { font-size: 13px; font-weight: 600; color: var(--text); }
  .user-role  { font-size: 10px; color: var(--text-lt); }
`;

export default Navbar;