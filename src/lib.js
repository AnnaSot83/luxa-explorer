import { useEffect, useState } from 'react';
import chains from '../chains.json';

export { chains };
// C always points to the currently selected chain.
export const C = { ...chains[0] };
export const selectChain = id => {
  const c = chains.find(x => x.id === id);
  if (c && c.id !== C.id) { Object.keys(C).forEach(k => delete C[k]); Object.assign(C, c); }
};
export const BONDED = '/cosmos/staking/v1beta1/validators?status=BOND_STATUS_BONDED&pagination.limit=200';

export const api = async p => {
  const r = await fetch(C.lcd + p);
  if (!r.ok) throw new Error(r.status + ' ' + p);
  return r.json();
};
export const fmt = u => {
  const d = C.decimals ?? 6, base = 10n ** BigInt(d), b = BigInt(u), f = b % base;
  return (b / base).toLocaleString() + (f ? '.' + String(f).padStart(d, '0').replace(/0+$/, '') : '');
};
export const fmtCompact = u => {
  const d = C.decimals ?? 6, base = 10n ** BigInt(d), amount = BigInt(u);
  const whole = amount / base;
  const suffix = whole >= 1_000_000_000n ? 'B' : whole >= 1_000_000n ? 'M' : whole >= 1_000n ? 'K' : '';
  if (!suffix) return fmt(amount);

  const divisor = suffix === 'B' ? 1_000_000_000n : suffix === 'M' ? 1_000_000n : 1_000n;
  const scaled = (amount * 100n) / (base * divisor);
  const fraction = String(scaled % 100n).padStart(2, '0').replace(/0+$/, '');
  return (scaled / 100n).toLocaleString() + (fraction ? '.' + fraction : '') + suffix;
};
export const short = (s, n = 10) => (s.length > 2 * n + 1 ? s.slice(0, n) + '…' + s.slice(-n) : s);
export const ago = t => {
  const s = Math.max(0, ((Date.now() - new Date(t)) / 1000) | 0);
  return s < 60 ? s + 's ago' : s < 3600 ? ((s / 60) | 0) + 'm ago' : s < 86400 ? ((s / 3600) | 0) + 'h ago' : new Date(t).toLocaleDateString();
};
export const types = t => (t.tx?.body?.messages || []).map(m => String(m['@type']).split('.').pop()).join(', ');
export const ibcDenom = async p =>
  'ibc/' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p)))].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

// Loads data when `deps` change; refreshes every `every` ms if given.
export function useApi(load, deps, every) {
  const [s, setS] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    const run = () => load().then(d => live && setS({ data: d, error: null })).catch(e => live && setS(p => ({ ...p, error: e.message })));
    setS({ data: null, error: null });
    run();
    const t = every && setInterval(run, every);
    return () => { live = false; clearInterval(t); };
  }, deps); // eslint-disable-line
  return s;
}
