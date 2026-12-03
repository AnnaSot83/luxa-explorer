# Contributing to LUXA Explorer

Thank you for helping build open-source infrastructure for the **LUXA Network (`luxa-1`)** and the Cosmos ecosystem!

## Ways to Contribute

1. **Register Public Validator Endpoints / Add Networks (`chains.json`)**
   - Add or update CORS-enabled LCD (`https://...`) and CometBFT RPC (`https://...`) endpoints in `chains.json`.
   - Place square PNG logos (`128x128` or `256x256`) inside `public/logos/<network-id>.png`.
   - Set `"type": "mainnet"` or `"type": "testnet"` accurately.

2. **Implement Roadmap Features**
   - **CosmWasm Contracts:** Code ID browser, contract state/query explorer, and execution history.
   - **Governance Proposals:** Proposal list, tally progress bars, deposit status, and vote breakdown.
   - **Internationalization (i18n):** Support for English, Arabic, French, Spanish, Russian, and Turkish.
   - **Validator Analytics:** Voting-power history charts, uptime/missed-blocks tracking, and commission details.

3. **Bug Fixes & UI Improvements**
   - Improve mobile responsiveness, error handling when an LCD endpoint times out, or search parsing (`block height`, `tx hash`, `luxa1...`, `luxavaloper1...`).

## Local Development Workflow

1. **Fork & Clone**
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/luxa-explorer.git
   cd luxa-explorer
   npm install