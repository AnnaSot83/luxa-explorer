<img width="1317" height="620" alt="image" src="https://github.com/user-attachments/assets/85b5bf72-a1df-4f33-802a-581a0fae1e79" />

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

### Adding a Chain Logo

1. Place a square logo image (`PNG` or `SVG`, recommended `128x128` or `192x192`) inside `public/logos/` (e.g. `public/logos/osmosis.png`).
2. Set `"logo": "/logos/<filename>"` on your chain object in `chains.json`.
3. If `logo` is omitted or fails to load, the explorer hides the broken image and displays the chain name.

## Roadmap

- [x] Home, blocks, transactions, validators, accounts, IBC
- [ ] CosmWasm contracts
- [ ] Governance proposals
- [ ] Six interface languages
- [ ] Voting-power history chart

## Contributing & Validator Participation

`luxa-explorer` is built as an open-source, community-maintained explorer for **`luxa-1`** and the broader Cosmos ecosystem. Validators, RPC providers, and developers are invited to participate:

- **Add Your Public RPC/LCD Endpoints or Network:** Fork this repository, update `chains.json` with your CORS-enabled LCD/RPC endpoints (or add a new Cosmos SDK chain + logo in `public/logos/`), and open a Pull Request.
- **Host a Validator Mirror:** Deploy your own instance on Cloudflare Pages, Vercel, or Netlify (`npm run build` → `dist/`) and share your mirror URL in our community channels.
- **Build Roadmap Features:** Pick an open issue from the **Roadmap** above (Governance proposals, CosmWasm contract viewer, multi-language i18n, or voting-power charts) and submit a PR.

See [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, CORS requirements, and Pull Request guidelines.

## License

Apache-2.0
