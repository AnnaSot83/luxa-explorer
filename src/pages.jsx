import { Link, useParams } from 'react-router-dom';
import { C, BONDED, api, fmt, short, ago, types, ibcDenom, useApi } from './lib.js';
import { Card, Pill, Copy, Table, Load } from './ui.jsx';

const need = (v, re) => { if (!re.test(v || '')) throw new Error('Invalid input'); return v; };

export function Home() {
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
  }, [], 8000);
  return (
    <Load s={s}>{d => {
      const pct = d.supply > 0n ? Number((d.staked * 10000n) / d.supply) / 100 : 0;
      return (<>
        <div className="cards">
          <Card k="Latest block" v={<Link to={'/block/' + d.h}>{d.h.toLocaleString()}</Link>} hint="A new block is added every few seconds" />
          <Card k="Validators" v={d.vals} hint="Computers that secure the network" />
          <Card k="Total supply" v={fmt(d.supply) + ' LUXA'} hint="Read live from the chain" />
          <Card k="Staked LUXA" v={fmt(d.staked)} hint={pct + '% of the supply is staked'} />
        </div>
        <h2>Latest blocks <span className="live">● live</span></h2>
        <Table head={['Height', 'Time', 'Txs', 'Proposer']} rows={d.blocks.map(b => [
          <Link to={'/block/' + b.block.header.height}>{b.block.header.height}</Link>,
          ago(b.block.header.time), b.block.data.txs.length, short(b.block.header.proposer_address)])} />
      </>);
    }}</Load>
  );
}
export function Block() {
  const { h } = useParams();
  const s = useApi(async () => {
    need(h, /^\d{1,12}$/);
    const [b, t] = await Promise.all([api('/cosmos/base/tendermint/v1beta1/blocks/' + h), api('/cosmos/tx/v1beta1/txs/block/' + h).catch(() => ({ tx_responses: [] }))]);
    return { hd: b.block.header, rs: t.tx_responses || [] };
  }, [h]);
  return (
    <Load s={s}>{({ hd, rs }) => (<>
      <h2>Block {h}</h2>
      <div className="cards">
        <Card k="Time" v={new Date(hd.time).toLocaleString()} />
        <Card k="Transactions" v={rs.length} />
        <Card k="Chain" v={hd.chain_id} />
      </div>
      <p><Link to={'/block/' + (Number(h) - 1)}>← previous</Link> · <Link to={'/block/' + (Number(h) + 1)}>next →</Link></p>
      {rs.length ? <Table head={['Tx hash', 'Messages', 'Status']} rows={rs.map(r => [<Link to={'/tx/' + r.txhash}>{short(r.txhash, 12)}</Link>, types(r), <Pill ok={r.code === 0} />])} />
        : <p className="muted">No transactions in this block.</p>}
    </>)}</Load>
  );
}

export function Tx() {
  const { hash } = useParams();
  const s = useApi(async () => (await api('/cosmos/tx/v1beta1/txs/' + need(hash, /^[0-9A-Fa-f]{64}$/))).tx_response, [hash]);
  return (
    <Load s={s}>{r => (<>
      <h2>Transaction</h2>
      <p className="mono">{r.txhash} <Copy text={r.txhash} /></p>
      <div className="cards">
        <Card k="Status" v={<Pill ok={r.code === 0} />} />
        <Card k="Block" v={<Link to={'/block/' + r.height}>{r.height}</Link>} />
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
  const s = useApi(async () => (await api(BONDED)).validators.sort((a, b) => (BigInt(b.tokens) > BigInt(a.tokens) ? 1 : -1)), []);
  return (
    <Load s={s}>{v => {
      const total = v.reduce((t, x) => t + BigInt(x.tokens), 0n) || 1n;
      return (<>
        <h2>Active validators ({v.length})</h2>
        <Table head={['#', 'Moniker', 'Voting power (LUXA)', 'Share', '', 'Commission', 'Jailed']} rows={v.map((x, i) => {
          const pct = Number((BigInt(x.tokens) * 10000n) / total) / 100;
          return [i + 1, x.description.moniker, fmt(x.tokens), pct + '%', <div className="bar"><i style={{ width: pct + '%' }} /></div>,
            (Number(x.commission.commission_rates.rate) * 100).toFixed(1) + '%', x.jailed ? 'yes' : 'no'];
        })} />
      </>);
    }}</Load>
  );
}

export function Account() {
  const { addr } = useParams();
  const s = useApi(async () => {
    need(addr, /^[a-z0-9]{20,100}$/);
    const [b, d] = await Promise.all([api('/cosmos/bank/v1beta1/balances/' + addr), api('/cosmos/staking/v1beta1/delegations/' + addr).catch(() => ({ delegation_responses: [] }))]);
    return { b: b.balances, d: d.delegation_responses };
  }, [addr]);
  return (
    <Load s={s}>{({ b, d }) => (<>
      <h2>Account</h2>
      <p className="mono">{addr} <Copy text={addr} /></p>
      <h2>Balances</h2>
      <Table head={['Denom', 'Amount (6 decimals)']} rows={b.map(x => [short(x.denom, 14), fmt(x.amount)])} />
      <h2>Delegations</h2>
      <Table head={['Validator', 'Amount (LUXA)']} rows={d.map(x => [short(x.delegation.validator_address, 14), fmt(x.balance.amount)])} />
    </>)}</Load>
  );
}

export function Ibc() {
  const s = useApi(async () => {
    const ch = (await api('/ibc/core/channel/v1/channels?pagination.limit=100')).channels;
    return Promise.all(ch.map(async c => ({ c, denom: await ibcDenom(`${c.counterparty.port_id}/${c.counterparty.channel_id}/${C.denom}`) })));
  }, []);
  return (
    <Load s={s}>{rows => (<>
      <h2>IBC channels</h2>
      <Table head={['Channel', 'Port', 'State', 'Counterparty channel', 'Connection', 'LUXA denom on counterparty']}
        rows={rows.map(({ c, denom }) => [c.channel_id, c.port_id, c.state.replace('STATE_', ''), c.counterparty.channel_id, c.connection_hops.join(', '), <code>{denom}</code>])} />
    </>)}</Load>
  );
}
