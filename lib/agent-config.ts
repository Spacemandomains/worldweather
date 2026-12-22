
export interface ServiceDef {
  slug: string; path: string; name: string; serviceName: string; tags: string[];
  description: string; priceEnv: string; defaultPrice: string;
  inputExample: Record<string, unknown>;
  inputSchema: Record<string, { type: string; description: string }>;
  inputRequired: string[];
  outputExample: Record<string, unknown>;
}
const weatherInput = { city: "Tokyo" };
const weatherSchema = {
  city: { type: "string", description: "City name anywhere on Earth, e.g. Tokyo, Berlin, Houston. Or send lat and lng instead." },
  lat: { type: "number", description: "Latitude -90..90 (with lng, instead of city)." },
  lng: { type: "number", description: "Longitude -180..180 (with lat, instead of city)." },
};
const weatherOutput = {
  location: { name: "Tokyo", lat: 35.68, lng: 139.69, country: "Japan" },
  current: { temperature_c: 12.4, temperature_f: 54.3, humidity_pct: 61, wind_kmh: 14, condition: "partly cloudy" },
  forecast_days: [{ date: "2026-12-23", high_c: 14, low_c: 6, precipitation_mm: 0, condition: "clear" }],
  alerts: [],
  sources: ["MET Norway (CC BY 4.0)"],
};
function weatherTier(slug:string, price:string, label:string): ServiceDef {
  return {
    slug, path: `/api/${slug}`, name: `Global Weather ${label}`,
    serviceName: "WorldWeather Global Forecast",
    tags: ["weather", "global weather forecast", "current conditions", "weather alerts", "forecast api"],
    description: `Current weather, 7-day forecast and official alerts (U.S.) for any city or coordinates on Earth. Same tool at four price points ($0.005/$0.01/$0.02/$0.05) — this endpoint is ${label}; pick any tier, response is identical. Pay per call in USDC via x402, no API key, no account. Failed calls are never charged.`,
    priceEnv: `PRICE_${slug.replace(/-/g,"_").toUpperCase()}`, defaultPrice: price,
    inputExample: weatherInput, inputSchema: weatherSchema, inputRequired: [],
    outputExample: weatherOutput,
  };
}
export const SERVICES: ServiceDef[] = [
  weatherTier("weather-0005","$0.005","$0.005 tier"),
  weatherTier("weather-001","$0.01","$0.01 tier"),
  weatherTier("weather-002","$0.02","$0.02 tier"),
  weatherTier("weather-005","$0.05","$0.05 tier"),
  {
    slug: "history", path: "/api/history", name: "Global Weather History",
    serviceName: "WorldWeather History",
    tags: ["weather history", "historical weather", "climate data", "nasa power", "past weather"],
    description: "Historical daily weather (temperature, humidity, wind, precipitation, solar) for any coordinates on Earth from NASA POWER satellite/model archive. Data lags real time by about 2-7 days — this is history, not a forecast. Pay per call in USDC via x402, no API key. Failed calls are never charged.",
    priceEnv: "PRICE_HISTORY", defaultPrice: "$0.05",
    inputExample: { city: "Berlin", days: 7 },
    inputSchema: { ...weatherSchema, days: { type: "number", description: "Days of history to return, 1-30, ending about 3 days ago. Default 7." } },
    inputRequired: [],
    outputExample: { location: { name: "Berlin", lat: 52.52, lng: 13.4 }, history: [{ date: "2026-12-15", temp_c: 3.1, humidity_pct: 80 }], sources: ["NASA POWER"] },
  },
  {
    slug: "briefing", path: "/api/briefing", name: "Global Weather Briefing",
    serviceName: "WorldWeather Briefing",
    tags: ["weather briefing", "global weather forecast", "weather alerts", "travel weather", "conditions report"],
    description: "Full weather briefing for any city or coordinates on Earth: current conditions, hourly next 24h, 7-day forecast, official U.S. alerts, and a plain-language summary an agent can act on. Pay per call in USDC via x402, no API key, no account. Failed calls are never charged.",
    priceEnv: "PRICE_BRIEFING", defaultPrice: "$0.10",
    inputExample: weatherInput, inputSchema: weatherSchema, inputRequired: [],
    outputExample: { ...weatherOutput, summary: "Partly cloudy and cool in Tokyo, warming tomorrow, no rain expected this week." },
  },
];
export function getService(slug: string): ServiceDef {
  const svc = SERVICES.find((s) => s.slug === slug);
  if (!svc) throw new Error(`Unknown service slug in agent-config: ${slug}`);
  return svc;
}
export function priceFor(svc: ServiceDef): string { return process.env[svc.priceEnv] ?? svc.defaultPrice; }
export function serviceOrigin(): string { return (process.env.SERVICE_ORIGIN ?? "https://planetweather.vercel.app").replace(/\/$/, ""); }
export const BRAND = {
  name: process.env.SERVICE_NAME ?? "WorldWeather",
  tagline: "Global weather for AI agents — any city on Earth, pay per call, no API key.",
};
