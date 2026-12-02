import { useState } from 'react';

export const Card = ({ k, v, hint }) => (
  <div className="card"><small>{k}</small><div>{v}</div>{hint && <em>{hint}</em>}</div>
);
export const Pill = ({ ok }) => <span className={'pill ' + (ok ? 'ok' : 'bad')}>{ok ? 'Success' : 'Failed'}</span>;
export function Copy({ text }) {
  const [done, setDone] = useState(false);
  const click = () => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1200); };
  return <button className="copy" onClick={click}>{done ? 'Copied' : 'Copy'}</button>;
}
export const Table = ({ head, rows }) => (
  <div className="scroll">
    <table>
      <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);
export const Load = ({ s, children }) =>
  s.data ? children(s.data) : s.error ? (
    <>
      <p className="err">Could not load data: {s.error}</p>
      <p className="muted">If the browser console shows a CORS error, enable CORS on the LCD endpoint.</p>
    </>
  ) : <div className="skeleton" />;
