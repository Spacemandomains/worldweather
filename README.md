# x402 Agent Template — sell any API to AI agents, per call

A ready-to-launch boilerplate for **pay-per-call AI agent services**.
Plug in any API, set a price per call, deploy, and AI agents pay you in
**USDC on Base** via the [x402 protocol](https://x402.org) — no accounts,
no API keys for your customers, no subscriptions, no invoicing.

Built from a live, revenue-tested service (WebReader) — the payment flow,
catalog discovery, and failure handling in this template are the exact
patterns running in production there.

## What you get

- **Payment factory** (`lib/x402.ts`) — wrap any JSON handler in one line
  and it becomes a paid endpoint: unpaid calls get HTTP 402 with payment
  instructions, paid calls settle **only on success** (failures return 502
  and are never charged), and every route declares the Bazaar discovery
  extension so Coinbase Bazaar / Agentic Market can auto-index it.
- **One config file** (`lib/agent-config.ts`) — define each service once
  (name, price, description, example input/output) and the **homepage,
  `/openapi.json`, and `/.well-known/x402`** are generated automatically.
  Those three files are what x402 directories read.
- **Two working example services**:
  - `POST /api/text-insight` ($0.05) — text analysis, no API key needed.
    Proves the whole flow out of the box.
  - `POST /api/api-bridge` ($0.25) — a fill-in-the-blank bridge to **any**
    external API: set `UPSTREAM_API_URL` / `UPSTREAM_API_KEY`, shape two
    small functions, rename, and sell it.
- **Free mode for development** — with no wallet address set, endpoints
  run unpaid so you can build and test locally at zero cost.
- **Go-live + directory playbooks** in `docs/` — mainnet switch, Vercel
  deploy, and how/where to list, distilled from actually doing it.
- **One-command directory submissions** (`npm run submit`) — after your
  first settled payment, the included script auto-submits your service
  to Agent402, x402dash, 402 Index, agent-tools.cloud, and x402-trust,
  verifies your Coinbase Bazaar cataloging (which Agentic Market
  mirrors), and prints guided steps for x402scan and PayAPI Market.

## Quick start

```bash
npm install
cp .env.example .env.local   # leave PAY_TO_ADDRESS empty for free mode
npm run dev

curl -X POST http://localhost:3000/api/text-insight \
  -H 'Content-Type: application/json' \
  -d '{"text":"Hello agent economy. This template sells APIs per call."}'
```

## Make it yours (15 minutes)

1. **Brand it** — set `SERVICE_NAME` / `SERVICE_TAGLINE` in `.env.local`.
2. **Wire your API** — set `UPSTREAM_API_URL` / `UPSTREAM_API_KEY` and
   edit the two marked functions in `lib/services/api-bridge.ts`.
3. **Rename + price it** — edit its entry in `lib/agent-config.ts`.
4. **Add more services** — follow `docs/ADD-A-SERVICE.md` (3 steps each).

## Go live

Follow `docs/GO-LIVE.md`: create a Coinbase Wallet, switch to Base
mainnet, add free Coinbase CDP keys (for Bazaar cataloging), deploy to
Vercel, make one test payment, then run `npm run submit` (see
`docs/DIRECTORIES.md`).

## Stack

Next.js 16 · `@x402/next` + `@x402/evm` (x402 v2) · TypeScript · Vercel-ready

## License

See `LICENSE.md` — buyers receive a commercial license to build and sell
services with this template. The template itself may not be resold or
redistributed as a template.
