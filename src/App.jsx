import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { C } from './lib.js';
import { Home, Block, Tx, Validators, Account, Ibc } from './pages.jsx';

function Shell() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [theme, setTheme] = useState(() => (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.title = C.name + ' · ' + C.chainId; }, []);

  const go = e => {
    e.preventDefault();
    const t = q.trim();
    if (/^\d+$/.test(t)) nav('/block/' + t);
    else if (/^[0-9a-fA-F]{64}$/.test(t)) nav('/tx/' + t.toUpperCase());
    else if (t.startsWith(C.prefix + '1')) nav('/account/' + t);
    else alert(`Enter a block height, a tx hash or a ${C.prefix}1… address`);
  };

  return (
    <>
      <header>
        <Link className="brand" to="/">
          <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
            <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#00ffcc" /><stop offset="1" stopColor="#38bdf8" /></linearGradient></defs>
            <circle cx="20" cy="20" r="18" fill="#06142b" stroke="url(#g)" strokeWidth="3" />
            <path d="M14 10h4v14h9v4H14z" fill="#fff" />
          </svg>
          LUXA <span>Explorer</span>
        </Link>
        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/validators">Validators</NavLink>
          <NavLink to="/ibc">IBC</NavLink>
        </nav>
        <button id="theme" aria-label="Switch theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>◐</button>
      </header>
      <section className={'hero' + (pathname === '/' ? '' : ' mini')}>
        <h1>Explore the <span>LUXA</span> blockchain</h1>
        <p>Search any block, transaction or wallet. No account needed.</p>
        <form onSubmit={go}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Block number, transaction hash or luxa1… address" autoComplete="off" />
          <button>Search</button>
        </form>
      </section>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/block/:h" element={<Block />} />
          <Route path="/tx/:hash" element={<Tx />} />
          <Route path="/validators" element={<Validators />} />
          <Route path="/account/:addr" element={<Account />} />
          <Route path="/ibc" element={<Ibc />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      <footer>Open source · Apache-2.0 · <a href="https://github.com/luxaecosystem">github.com/luxaecosystem</a> · <a href="https://luxaecosystem.xyz">luxaecosystem.xyz</a></footer>
    </>
  );
}

export default function App() { return <HashRouter><Shell /></HashRouter>; }
