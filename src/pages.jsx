import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { C, chains, BONDED, api, fmt, short, ago, types, ibcDenom, useApi } from './lib.js';
import { Card, Pill, Copy, Table, Load } from './ui.jsx';

const need = (v, re) => { if (!re.test(v || '')) throw new Error('Invalid input'); return v; };
const to = p => '/' + C.id + p;

function LogoOrText({ logo, label, size = 18 }) {
  const [failed, setFailed] = useState(false);
  if (logo && !failed) {
    return (
      <img
        src={logo}
        alt={label || ''}
        title={label}
        width={size}
        height={size}
        onError={() => setFailed(true)}
        style={{ width: size, height: size, objectFit: 'contain', borderRadius: '50%', verticalAlign: 'middle' }}
      />
    );
  }
  return <span>{label}</span>;
}

export function Directory() {
  const [tab, setTab] = useState('mainnet');
  const kind = c => c.type || 'mainnet';
  const list = chains.filter(c => kind(c) === tab);
  return (<>
    <h2>Network Directory</h2>
    <div className="tabs">
      {['mainnet', 'testnet'].map(t => (
        <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
          {t[0].toUpperCase() + t.slice(1)} ({chains.filter(c => kind(c) === t).length})
        </button>))}
    </div>
    {list.length ? (
      <div className="grid">
        {list.map(c => (
          <Link key={c.id} to={'/' + c.id} className="net">
            <LogoOrText logo={c.logo} label={c.name} size={28} />
            {!c.logo && <b>{c.name}</b>}
            <span>{c.denom}</span>
          </Link>))}
      </div>) : <p className="muted">No networks here yet.</p>}
  </>);
}

export function Home() {
  const { chain } = useParams();
  const s = useApi(async () => {
    const [latest, sup, vals, pool] = await Promise.all([
      api('/cosmos/base/tendermint/v1beta1/blocks/latest'),
      api('/cosmos/bank/v1beta1/supply/by_denom?denom=' + C.denom),
      api(BONDED),
      api('/cosmos/staking/v1beta1/pool')]);
    const h = Number(latest.block.header.height);
    const prev = await Promise.all([1, 2, 3, 4, 5, 6, 7].map(i => api('/cosmos/base/tendermint/v1beta1/blocks/' + (h - i)).catch(() => null)));
    return {
      h, blocks: [latest, ...prev.filter(Boolean)],
      supply: BigInt(sup.amount.amount),
      staked: BigInt(pool.pool.bonded_tokens),
      vals: vals.validators.length };
  }, [chain], 8000);
  return (
    <Load s={s}>{d => {
      const pct = d.supply > 0n ? Number((d.staked * 10000n) / d.supply) / 100 : 0;
      const assetBadge = <LogoOrText logo={C.logo} label={C.display} size={20} />;
      return (<>
        <div className="cards">
          <Card k="Latest block" v={<Link to={to('/block/' + d.h)}>{d.h.toLocaleString()}</Link>} hint="A new block is added every few seconds" />
          <Card k="Validators" v={d.vals} hint="Computers that secure the network" />
          <Card k="Total supply" v={<span className="exact-val">{fmt(d.supply)} {assetBadge}</span>} hint="Read live from the chain" />
          <Card k={<>Staked {assetBadge}</>} v={<span className="exact-val">{fmt(d.staked)}</span>} hint={pct + '% of the supply is staked'} />
        </div>
        <h2>Latest blocks <span className="live">● live</span></h2>
        <Table head={['Height', 'Time', 'Txs', 'Proposer']} rows={d.blocks.map(b => [
          <Link to={to('/block/' + b.block.header.height)}>{b.block.header.height}</Link>,
          ago(b.block.header.time), b.block.data.txs.length, short(b.block.header.proposer_address)])} />
      </>);
    }}</Load>
  );
}

export function Block() {
  const { chain, h } = useParams();
  const s = useApi(async () => {
    need(h, /^\d{1,12}$/);
    const [b, t] = await Promise.all([api('/cosmos/base/tendermint/v1beta1/blocks/' + h), api('/cosmos/tx/v1beta1/txs/block/' + h).catch(() => ({ tx_responses: [] }))]);
    return { hd: b.block.header, rs: t.tx_responses || [] };
  }, [chain, h]);
  return (
    <Load s={s}>{({ hd, rs }) => (<>
      <h2>Block {h}</h2>
      <div className="cards">
        <Card k="Time" v={new Date(hd.time).toLocaleString()} />
        <Card k="Transactions" v={rs.length} />
        <Card k="Chain" v={hd.chain_id} />
      </div>
      <p><Link to={to('/block/' + (Number(h) - 1))}>← previous</Link> · <Link to={to('/block/' + (Number(h) + 1))}>next →</Link></p>
      {rs.length ? <Table head={['Tx hash', 'Messages', 'Status']} rows={rs.map(r => [<Link to={to('/tx/' + r.txhash)}>{short(r.txhash, 12)}</Link>, types(r), <Pill ok={r.code === 0} />])} />
        : <p className="muted">No transactions in this block.</p>}
    </>)}</Load>
  );
}

export function Tx() {
  const { chain, hash } = useParams();
  const s = useApi(async () => (await api('/cosmos/tx/v1beta1/txs/' + need(hash, /^[0-9A-Fa-f]{64}$/))).tx_response, [chain, hash]);
  return (
    <Load s={s}>{r => (<>
      <h2>Transaction</h2>
      <p className="mono">{r.txhash} <Copy text={r.txhash} /></p>
      <div className="cards">
        <Card k="Status" v={<Pill ok={r.code === 0} />} />
        <Card k="Block" v={<Link to={to('/block/' + r.height)}>{r.height}</Link>} />
        <Card k="Gas used / wanted" v={r.gas_used + ' / ' + r.gas_wanted} />
        <Card k="Time" v={r.timestamp} />
      </div>
      <h2>Messages</h2>
      <pre>{JSON.stringify(r.tx?.body?.messages, null, 2)}</pre>
      {r.tx?.body?.memo && <><h2>Memo</h2><pre>{r.tx.body.memo}</pre></>}
      {r.code !== 0 && <><h2>Error log</h2><pre>{r.raw_log}</pre></>}
    </>)}</Load>
  );
}

export function Validators() {
  const { chain } = useParams();
  const s = useApi(async () => (await api(BONDED)).validators.sort((a, b) => (BigInt(b.tokens) > BigInt(a.tokens) ? 1 : -1)), [chain]);
  return (
    <Load s={s}>{v => {
      const total = v.reduce((t, x) => t + BigInt(x.tokens), 0n) || 1n;
      const vpHeader = <>Voting power (<LogoOrText logo={C.logo} label={C.display} size={15} />)</>;
      return (<>
        <h2>Active validators ({v.length})</h2>
        <Table head={['#', 'Moniker', vpHeader, 'Share', '', 'Commission', 'Jailed']} rows={v.map((x, i) => {
          const pct = Number((BigInt(x.tokens) * 10000n) / total) / 100;
          return [i + 1, x.description.moniker, fmt(x.tokens), pct + '%', <div className="bar"><i style={{ width: pct + '%' }} /></div>,
            (Number(x.commission.commission_rates.rate) * 100).toFixed(1) + '%', x.jailed ? 'yes' : 'no'];
        })} />
      </>);
    }}</Load>
  );
}

export function Account() {
  const { chain, addr } = useParams();
  const s = useApi(async () => {
    need(addr, /^[a-z0-9]{20,100}$/);
    const [b, d] = await Promise.all([api('/cosmos/bank/v1beta1/balances/' + addr), api('/cosmos/staking/v1beta1/delegations/' + addr).catch(() => ({ delegation_responses: [] }))]);
    return { b: b.balances, d: d.delegation_responses };
  }, [chain, addr]);
  return (
    <Load s={s}>{({ b, d }) => {
      const delHeader = <>Amount (<LogoOrText logo={C.logo} label={C.display} size={15} />)</>;
      return (<>
        <h2>Account</h2>
        <p className="mono">{addr} <Copy text={addr} /></p>
        <h2>Balances</h2>
        <Table head={['Denom', 'Amount']} rows={b.map(x => [
          x.denom === C.denom ? <LogoOrText logo={C.logo} label={C.display || x.denom} size={18} /> : short(x.denom, 14),
          fmt(x.amount),
        ])} />
        <h2>Delegations</h2>
        <Table head={['Validator', delHeader]} rows={d.map(x => [short(x.delegation.validator_address, 14), fmt(x.balance.amount)])} />
      </>);
    }}</Load>
  );
}

export function Ibc() {
  const { chain } = useParams();
  const s = useApi(async () => {
    const ch = (await api('/ibc/core/channel/v1/channels?pagination.limit=100')).channels;
    return Promise.all(ch.map(async c => ({ c, denom: await ibcDenom(`${c.counterparty.port_id}/${c.counterparty.channel_id}/${C.denom}`) })));
  }, [chain]);
  return (
    <Load s={s}>{rows => {
      const ibcHeader = <><LogoOrText logo={C.logo} label={C.display} size={15} /> denom on counterparty</>;
      return (<>
        <h2>IBC channels</h2>
        <Table head={['Channel', 'Port', 'State', 'Counterparty channel', 'Connection', ibcHeader]}
          rows={rows.map(({ c, denom }) => [c.channel_id, c.port_id, c.state.replace('STATE_', ''), c.counterparty.channel_id, c.connection_hops.join(', '), <code>{denom}</code>])} />
      </>);
    }}</Load>
  );
}