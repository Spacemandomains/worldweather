
import { SERVICES, priceFor, serviceOrigin } from "@/lib/agent-config";
export async function GET() {
  const origin = serviceOrigin();
  const lines = SERVICES.map(s=>`- POST ${origin}/api/${s.slug} — ${priceFor(s)} — ${s.name}`).join("\n");
  const text = `# WorldWeather — global weather for AI agents

Current conditions, hourly + 7-day forecast, and official U.S. alerts for any
city or coordinates on Earth. Pay per call in USDC on Base via x402.
No API key, no account. Failed calls are never charged (settlement on 2xx only).

## Endpoints (same weather tool at four price points — identical response)
${lines}

## Call shape
POST with JSON {"city":"Tokyo"} or {"lat":35.68,"lng":139.69}.
Call unpaid first to receive the x402 payment challenge, pay, retry with the
payment header. History endpoint accepts {"days":7} (1-30) and returns NASA
POWER archive data lagging real time by about 2-7 days — history, not forecast.

## Sources and licences
Data from MET Norway (CC BY 4.0). U.S. alerts: NOAA National Weather Service.
History: NASA POWER. City lookup: OpenStreetMap contributors.
`;
  return new Response(text, { headers: { "Content-Type": "text/plain" } });
}
