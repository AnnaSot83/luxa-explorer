import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, LogOut, Copy, User, Repeat, X } from 'lucide-react';
import { C, chains } from './lib.js';

const Ctx = createContext(null);
export const useKeplr = () => useContext(Ctx);

const KEY = 'explorer:keplr-chain'; // only the chain id is remembered, never keys
const bech32 = p => ({
  bech32PrefixAccAddr: p, bech32PrefixAccPub: p + 'pub',
  bech32PrefixValAddr: p + 'valoper', bech32PrefixValPub: p + 'valoperpub',
  bech32PrefixConsAddr: p + 'valcons', bech32PrefixConsPub: p + 'valconspub',
});
const cur = c => ({ coinDenom: c.display, coinMinimalDenom: c.denom, coinDecimals: c.decimals ?? 6 });
const chainInfo = c => ({
  chainId: c.chainId, chainName: c.name, rpc: c.rpc, rest: c.lcd,
  bip44: { coinType: c.coinType ?? 118 }, bech32Config: bech32(c.prefix),
  currencies: [cur(c)], stakeCurrency: cur(c),
  // Check gasPriceStep against the node's minimum-gas-prices before enabling transactions.
  feeCurrencies: [{ ...cur(c), gasPriceStep: c.gasPriceStep ?? { low: 0.01, average: 0.025, high: 0.04 } }],
});
const fmtAmt = (u, d) => {
  const base = 10n ** BigInt(d), b = BigInt(u), f = b % base;
  return (b / base).toLocaleString() + (f ? '.' + String(f).padStart(d, '0').replace(/0+$/, '').slice(0, 4) : '');
};

async function connectKeplr(c) {
  const k = window.keplr;
  if (!k) throw new Error('NO_KEPLR');
  try { await k.enable(c.chainId); }
  catch (e) {
    if (!/no chain info/i.test(e?.message || '')) throw e;
    await k.experimentalSuggestChain(chainInfo(c)); // adds the network to Keplr if it is unknown
    await k.enable(c.chainId);
  }
  const key = await k.getKey(c.chainId);
  return { address: key.bech32Address, name: key.name, id: c.id };
}

export function KeplrProvider({ children }) {
  const [acct, setAcct] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [picker, setPicker] = useState(false);
  const ref = useRef(null);
  ref.current = acct;

  const connect = useCallback(async c => {
    setBusy(true); setMsg('');
    try {
      setAcct(await connectKeplr(c)); setPicker(false);
      try { localStorage.setItem(KEY, c.id); } catch { /* storage unavailable */ }
    } catch (e) {
      const m = e?.message || '';
      setMsg(m === 'NO_KEPLR' ? 'Keplr not found. Install the extension, or open this page in the Keplr app browser.'
        : /reject|denied|cancel/i.test(m) ? 'Request cancelled.' : m || 'Could not connect.');
    } finally { setBusy(false); }
  }, []);
  const disconnect = useCallback(() => { setAcct(null); try { localStorage.removeItem(KEY); } catch { /* ignore */ } }, []);

  useEffect(() => { // silently restore the previous session
    let id; try { id = localStorage.getItem(KEY); } catch { /* ignore */ }
    const c = chains.find(x => x.id === id);
    if (!c) return;
    const go = () => connectKeplr(c).then(setAcct).catch(() => {});
    if (window.keplr) go(); else window.addEventListener('load', go, { once: true });
  }, []);
  useEffect(() => { // follow account switches made inside Keplr
    const on = () => { const c = ref.current && chains.find(x => x.id === ref.current.id); if (c) connectKeplr(c).then(setAcct).catch(() => {}); };
    window.addEventListener('keplr_keystorechange', on);
    return () => window.removeEventListener('keplr_keystorechange', on);
  }, []);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 7000); return () => clearTimeout(t); }, [msg]);

  return (
    <Ctx.Provider value={{ acct, busy, connect, disconnect, setPicker }}>
      {children}
      {picker && <NetworkPicker />}
      {msg && <div className="toast" role="status">{msg} {msg.startsWith('Keplr not found') && <a href="https://www.keplr.app/download" target="_blank" rel="noreferrer">Get Keplr</a>}</div>}
    </Ctx.Provider>
  );
}

function NetworkPicker() {
  const { connect, setPicker, busy } = useKeplr();
  useEffect(() => {
    const k = e => e.key === 'Escape' && setPicker(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [setPicker]);
  return (
    <div className="modal" onClick={() => setPicker(false)}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Select network" onClick={e => e.stopPropagation()}>
        <button className="x" aria-label="Close" onClick={() => setPicker(false)}><X size={18} /></button>
        <h2 style={{ marginTop: 0 }}>Select network</h2>
        <p className="muted">Choose a network to connect your Keplr wallet.</p>
        <div className="grid">
          {chains.map(c => (
            <button key={c.id} className={'net' + (c.id === C.id ? ' cur' : '')} disabled={busy} onClick={() => connect(c)}>
              {c.logo && <img src={c.logo} alt="" />}<b>{c.name}</b><span className="badge">{c.type || 'mainnet'}</span>
            </button>))}
        </div>
      </div>
    </div>
  );
}

export function KeplrButton() {
  const { acct, busy, connect, disconnect, setPicker } = useKeplr();
  const [menu, setMenu] = useState(false);
  const [bal, setBal] = useState(null);
  const box = useRef(null);
  const chain = acct && chains.find(c => c.id === acct.id);

  useEffect(() => {
    if (!chain) { setBal(null); return; }
    let live = true;
    fetch(`${chain.lcd}/cosmos/bank/v1beta1/balances/${acct.address}`).then(r => r.json())
      .then(d => { const b = (d.balances || []).find(x => x.denom === chain.denom); if (live) setBal(fmtAmt(b?.amount || '0', chain.decimals ?? 6) + ' ' + chain.display); })
      .catch(() => live && setBal(null));
    return () => { live = false; };
  }, [acct?.address, chain?.id]); // eslint-disable-line
  useEffect(() => {
    const close = e => { if (box.current && !box.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!acct) {
    return (
      <button className="kbtn" disabled={busy} onClick={() => (chains.length === 1 ? connect(chains[0]) : setPicker(true))}>
        <Wallet size={16} /> {busy ? 'Connecting…' : 'Connect Keplr'}
      </button>
    );
  }
  const a = acct.address;
  return (
    <div className="kwrap" ref={box}>
      <button className="kbtn on" onClick={() => setMenu(m => !m)}>
        {chain?.logo && <img src={chain.logo} alt="" width="18" height="18" />}{a.slice(0, 8)}…{a.slice(-4)}
      </button>
      {menu && (
        <div className="kmenu">
          <small>{acct.name}</small>
          {bal && <strong>{bal}</strong>}
          <Link to={`/${acct.id}/account/${a}`} onClick={() => setMenu(false)}><User size={15} /> My account</Link>
          <button onClick={() => { navigator.clipboard?.writeText(a); setMenu(false); }}><Copy size={15} /> Copy address</button>
          {chains.length > 1 && <button onClick={() => { setMenu(false); setPicker(true); }}><Repeat size={15} /> Switch network</button>}
          <button onClick={() => { disconnect(); setMenu(false); }}><LogOut size={15} /> Disconnect</button>
        </div>
      )}
    </div>
  );
}
