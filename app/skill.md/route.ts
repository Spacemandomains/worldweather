
import { serviceOrigin } from "@/lib/agent-config";
export async function GET() {
  const origin = serviceOrigin();
  const text = `---
name: worldweather
description: Global weather for AI agents — current conditions, forecast and U.S. alerts for any city on Earth, pay per call in USDC via x402, no API key.
---

# WorldWeather

## Endpoints (same tool, four price points, identical response)
- POST ${origin}/api/weather-0005 — $0.005
- POST ${origin}/api/weather-001 — $0.01
- POST ${origin}/api/weather-002 — $0.02
- POST ${origin}/api/weather-005 — $0.05
- POST ${origin}/api/briefing — $0.10 (adds plain-language summary)
- POST ${origin}/api/history — $0.05 (NASA POWER archive, 2-7 day lag)

## Input
{"city":"Tokyo"} or {"lat":35.68,"lng":139.69}. History also takes {"days":7}.

## Flow
1. POST unpaid -> HTTP 402 with x402 payment challenge (USDC on Base).
2. Pay and retry with the payment header.
3. 200 returns location, current, hourly_next_24h, forecast_days, alerts, sources.
Failed calls return 502 and are never charged.

## Sources
Data from MET Norway (CC BY 4.0); U.S. alerts NOAA NWS; history NASA POWER.
`;
  return new Response(text, { headers: { "Content-Type": "text/markdown" } });
}
