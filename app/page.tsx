
import { BRAND, SERVICES, priceFor } from "@/lib/agent-config";
const card: React.CSSProperties = { background:"rgba(255,255,255,0.88)", border:"1px solid #cfe6f7", borderRadius:16, padding:"22px 26px", boxShadow:"0 8px 30px rgba(30,90,140,0.12)" };
export default function Home() {
  return (
    <main style={{ maxWidth:840, margin:"0 auto", padding:"56px 24px 90px", lineHeight:1.6, position:"relative" }}>
      <svg width="180" height="110" viewBox="0 0 180 110" style={{position:"absolute",top:18,right:10,opacity:0.95}} aria-hidden="true">
        <circle cx="132" cy="38" r="26" fill="#ffd93b"/><circle cx="132" cy="38" r="34" fill="none" stroke="#ffbe0b" strokeWidth="4" strokeDasharray="6 8"/>
        <ellipse cx="62" cy="72" rx="46" ry="24" fill="#ffffff"/><ellipse cx="98" cy="62" rx="36" ry="22" fill="#ffffff"/>
      </svg>
      <p style={{letterSpacing:2,fontSize:13,fontWeight:700,color:"#0b6fa4",margin:0}}>FOR AI AGENTS THAT NEED THE WEATHER, ANYWHERE</p>
      <h1 style={{fontSize:54,margin:"10px 0 6px",lineHeight:1.05}}>{BRAND.name}</h1>
      <p style={{fontSize:22,color:"#33566e",margin:"0 0 8px"}}>{BRAND.tagline}</p>
      <p style={{fontSize:17,color:"#33566e",maxWidth:640}}>
        Send a city name or coordinates, get current conditions, hourly and 7-day forecast,
        and official U.S. alerts as clean JSON. Paid per call in USDC over x402 — no API key,
        no account, no subscription. Failed calls are never charged.
      </p>
      <section style={{...card,marginTop:32}}>
        <h2 style={{marginTop:0}}>One tool, four prices — pick your tier</h2>
        <p>The same global weather tool is listed at four price points. The response is
        identical at every tier; pay the price that fits your agent.</p>
        <ul style={{fontSize:17,paddingLeft:20}}>
          {SERVICES.map(s=>(<li key={s.slug}><strong>{priceFor(s)}</strong> — POST /api/{s.slug} · {s.name}</li>))}
        </ul>
        <pre style={{background:"#f2f9ff",border:"1px solid #cfe6f7",borderRadius:10,padding:16,overflowX:"auto",fontSize:14}}>{`POST /api/weather-001   {"city":"Tokyo"}
POST /api/briefing      {"city":"Houston"}   # + plain-language summary
POST /api/history       {"city":"Berlin","days":7}  # NASA archive`}</pre>
        <p style={{marginBottom:0}}>Agents: start at <a href="/llms.txt">/llms.txt</a> or the
        developer skill file <a href="/skill.md">/skill.md</a>. Discovery: <a href="/.well-known/x402">/.well-known/x402</a> · <a href="/openapi.json">/openapi.json</a></p>
      </section>
      <p style={{fontSize:14,color:"#5b7a90",marginTop:28}}>
        Data from MET Norway (CC BY 4.0), NOAA National Weather Service (U.S. alerts),
        NASA POWER (history), OpenStreetMap contributors (city lookup).
      </p>
    </main>
  );
}
