# LUXA Explorer (React)

Open-source block explorer for the LUXA Network (`luxa-1`), built with React, Vite and React Router. It reads directly from the public LCD (REST) endpoint: no backend needed.

**Pages:** home (live blocks, supply, fixed-cap check), blocks, transactions, validators (voting-power share), accounts, IBC channels.

## Run locally

```bash
npm install
npm run dev
```

## Build and deploy

```bash
npm run build   # output in dist/
```

Cloudflare Pages / Vercel / Netlify: build command `npm run build`, output directory `dist`.
The LCD server must send CORS headers (`Access-Control-Allow-Origin`) or the browser will block the requests.

## Add another network

Open `chains.json` and add a new object to the array after the LUXA entry. Make sure to separate entries with a comma:

```json
{
  "id": "network-id",
  "name": "Network Name",
  "chainId": "chain-id-1",
  "type": "mainnet",
  "prefix": "prefix",
  "denom": "ubase",
  "display": "SYMBOL",
  "decimals": 6,
  "lcd": "https://network-lcd-address",
  "rpc": "https://network-rpc-address",
  "logo": "/logos/network-id.png"
}
```

Replace the example values with the network's details and add its logo to `public/logos/`. Set `"type"` to `"testnet"` to show the network in the Testnet tab.

## Roadmap

- [x] Home, blocks, transactions, validators, accounts, IBC
- [ ] CosmWasm contracts
- [ ] Governance proposals
- [ ] Six interface languages
- [ ] Voting-power history chart

## License

Apache-2.0
