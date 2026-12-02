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

## Use it for another Cosmos chain

Edit only `chain.json` (chain ID, Bech32 prefix, base denom, max supply, LCD URL).

## Roadmap

- [x] Home, blocks, transactions, validators, accounts, IBC
- [ ] CosmWasm contracts
- [ ] Governance proposals
- [ ] Six interface languages
- [ ] Voting-power history chart

## License

Apache-2.0
