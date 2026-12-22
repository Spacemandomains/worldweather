
import { NextRequest, NextResponse } from "next/server";
import { readJson, fail } from "../x402";
import { logPayment } from "../payment-log";

const UA = "WorldWeather/1.0 (https://planetweather.vercel.app; contact via site)";
const cache = new Map<string, { at: number; data: unknown }>();
async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.data as T;
  const data = await fn();
  cache.set(key, { at: Date.now(), data });
  return data;
}
async function fetchJson(url: string, headers: Record<string,string> = {}): Promise<any> {
  const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json", ...headers }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`upstream ${r.status} for ${new URL(url).hostname}`);
  return r.json();
}
export interface Place { name: string; lat: number; lng: number; country?: string }
export async function resolvePlace(body: Record<string, unknown>): Promise<Place> {
  const lat = Number(body.lat), lng = Number(body.lng ?? body.lon);
  if (Number.isFinite(lat) && Number.isFinite(lng) && body.lat !== undefined) {
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) throw new Error("lat/lng out of range");
    return { name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`, lat, lng };
  }
  const city = typeof body.city === "string" ? body.city.trim() : "";
  if (!city) throw new Error("send {city} or {lat,lng}");
  return cached(`geo:${city.toLowerCase()}`, 86400000, async () => {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(city)}`;
    const rows = await fetchJson(url);
    if (!rows?.length) throw new Error(`city not found: ${city}`);
    const parts = String(rows[0].display_name).split(",").map((s:string)=>s.trim());
    return { name: parts[0], lat: Number(rows[0].lat), lng: Number(rows[0].lon), country: parts[parts.length-1] };
  });
}
const SYMBOLS: Record<string,string> = { clearsky:"clear", fair:"fair", partlycloudy:"partly cloudy", cloudy:"cloudy", fog:"fog", lightrain:"light rain", rain:"rain", heavyrain:"heavy rain", lightsnow:"light snow", snow:"snow", heavysnow:"heavy snow", rainshowers:"rain showers", lightrainshowers:"light rain showers", heavyrainshowers:"heavy rain showers", lightssnowshowers:"light snow showers", lightsnowshowers:"light snow showers", heavysnowshowers:"heavy snow showers", lightrainandthunder:"light rain and thunder", rainandthunder:"rain and thunder", snowandthunder:"snow and thunder", snowshowers:"snow showers", thunderstorm:"thunderstorm", sleet:"sleet" };
function condition(code?: string): string {
  if (!code) return "unknown";
  const base = code.replace(/_(day|night|polartwilight)$/,"");
  return SYMBOLS[base] ?? base.replace(/([a-z])([A-Z])/g,"$1 $2");
}
async function metForecast(place: Place) {
  const lat = place.lat.toFixed(4), lon = place.lng.toFixed(4);
  return cached(`met:${lat},${lon}`, 1800000, () =>
    fetchJson(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`));
}
async function nwsAlerts(place: Place): Promise<unknown[]> {
  // NWS covers U.S. + territories; outside coverage the points call 404s.
  try {
    const pt = await cached(`nwspt:${place.lat.toFixed(3)},${place.lng.toFixed(3)}`, 86400000, () =>
      fetchJson(`https://api.weather.gov/points/${place.lat.toFixed(4)},${place.lng.toFixed(4)}`));
    const zone = pt?.properties?.forecastZone?.split("/").pop();
    if (!zone) return [];
    const data = await cached(`nwsalert:${zone}`, 600000, () =>
      fetchJson(`https://api.weather.gov/alerts/active/zone/${zone}`));
    return (data.features ?? []).slice(0,5).map((f:any)=>({
      event: f.properties.event, headline: f.properties.headline,
      severity: f.properties.severity, expires: f.properties.expires,
    }));
  } catch { return []; }
}
export async function weatherData(place: Place) {
  const [met, alerts] = await Promise.all([metForecast(place), nwsAlerts(place)]);
  const series = met?.properties?.timeseries ?? [];
  if (!series.length) throw new Error("forecast unavailable for this location");
  const now = series[0];
  const d = now.data.instant.details;
  const hourly = series.slice(0,24).map((t:any)=>({
    time: t.time,
    temperature_c: t.data.instant.details.air_temperature,
    condition: condition(t.data.next_1_hours?.summary?.symbol_code),
    precipitation_mm: t.data.next_1_hours?.details?.precipitation_amount ?? null,
  }));
  const byDay = new Map<string, any[]>();
  for (const t of series) {
    const day = t.time.slice(0,10);
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day)!.push(t);
  }
  const forecast_days = [...byDay.entries()].slice(0,7).map(([date, rows]) => {
    const temps = rows.map((r:any)=>r.data.instant.details.air_temperature).filter((v:any)=>typeof v==="number");
    const precip = rows.reduce((s:number,r:any)=>s+(r.data.next_1_hours?.details?.precipitation_amount ?? r.data.next_6_hours?.details?.precipitation_amount ?? 0),0);
    const midday = rows[Math.floor(rows.length/2)];
    return { date, high_c: Math.max(...temps), low_c: Math.min(...temps),
      precipitation_mm: Math.round(precip*10)/10,
      condition: condition(midday?.data?.next_6_hours?.summary?.symbol_code ?? midday?.data?.next_1_hours?.summary?.symbol_code) };
  });
  const tempC = d.air_temperature;
  return {
    location: place,
    current: {
      temperature_c: tempC,
      temperature_f: typeof tempC==="number" ? Math.round((tempC*9/5+32)*10)/10 : null,
      humidity_pct: d.relative_humidity ?? null,
      wind_kmh: typeof d.wind_speed==="number" ? Math.round(d.wind_speed*3.6*10)/10 : null,
      wind_direction_deg: d.wind_from_direction ?? null,
      pressure_hpa: d.air_pressure_at_sea_level ?? null,
      condition: condition(now.data.next_1_hours?.summary?.symbol_code),
      observed_at: now.time,
    },
    hourly_next_24h: hourly,
    forecast_days,
    alerts,
    sources: ["Data from MET Norway (CC BY 4.0)", ...(alerts.length?["NOAA National Weather Service alerts"]:[])],
  };
}
export function weatherHandler(slug: string, price: number) {
  return async (request: NextRequest) => {
    const parsed = await readJson(request);
    if ("error" in parsed) return parsed.error;
    try {
      const place = await resolvePlace(parsed.body);
      const data = await weatherData(place);
      await logPayment(request, `worldweather/${slug}`, price);
      return NextResponse.json({ ...data, price_tier_usd: price });
    } catch (e) {
      return fail(e instanceof Error ? e.message : "weather lookup failed");
    }
  };
}
export async function briefingHandler(request: NextRequest) {
  const parsed = await readJson(request);
  if ("error" in parsed) return parsed.error;
  try {
    const place = await resolvePlace(parsed.body);
    const data = await weatherData(place);
    const c = data.current, t = data.forecast_days[0], tm = data.forecast_days[1];
    const summary = `${c.condition} in ${place.name}, ${c.temperature_c}°C now` +
      (t ? `, high ${t.high_c}°C / low ${t.low_c}°C today` : "") +
      (tm ? `; tomorrow ${tm.condition}, high ${tm.high_c}°C` : "") +
      (data.alerts.length ? `. ALERT: ${(data.alerts[0] as any).event}` : ". No active alerts") + ".";
    await logPayment(request, "worldweather/briefing", 0.10);
    return NextResponse.json({ ...data, summary, price_tier_usd: 0.10 });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "briefing failed");
  }
}
export async function historyHandler(request: NextRequest) {
  const parsed = await readJson(request);
  if ("error" in parsed) return parsed.error;
  try {
    const place = await resolvePlace(parsed.body);
    const days = Math.min(30, Math.max(1, Number(parsed.body.days ?? 7) || 7));
    const end = new Date(Date.now() - 3*86400000);
    const start = new Date(end.getTime() - (days-1)*86400000);
    const fmt = (x:Date)=>x.toISOString().slice(0,10).replace(/-/g,"");
    const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,PRECTOTCORR,ALLSKY_SFC_SW_DWN&community=RE&longitude=${place.lng.toFixed(4)}&latitude=${place.lat.toFixed(4)}&start=${fmt(start)}&end=${fmt(end)}&format=JSON`;
    const data = await cached(`nasa:${place.lat.toFixed(3)},${place.lng.toFixed(3)},${days}`, 21600000, () => fetchJson(url));
    const p = data?.properties?.parameter;
    if (!p?.T2M) throw new Error("history unavailable for this location");
    const clean = (v:any)=> (typeof v==="number" && v > -900 ? v : null);
    const history = Object.keys(p.T2M).sort().map((k)=>({
      date: `${k.slice(0,4)}-${k.slice(4,6)}-${k.slice(6,8)}`,
      temp_c: clean(p.T2M[k]), high_c: clean(p.T2M_MAX?.[k]), low_c: clean(p.T2M_MIN?.[k]),
      humidity_pct: clean(p.RH2M?.[k]), wind_ms: clean(p.WS2M?.[k]),
      precipitation_mm: clean(p.PRECTOTCORR?.[k]), solar_kwh_m2: clean(p.ALLSKY_SFC_SW_DWN?.[k]),
    }));
    await logPayment(request, "worldweather/history", 0.05);
    return NextResponse.json({ location: place, history,
      note: "NASA POWER archive; lags real time by about 2-7 days. History, not a forecast.",
      sources: ["NASA POWER (public domain, acknowledge POWER project)"], price_tier_usd: 0.05 });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "history lookup failed");
  }
}
