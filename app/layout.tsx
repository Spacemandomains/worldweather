
import type { ReactNode } from "react";
import { BRAND } from "@/lib/agent-config";
export const metadata = { title: `${BRAND.name} — global weather for AI agents`, description: BRAND.tagline };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en"><body style={{ margin:0, fontFamily:"system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif",
      background:"linear-gradient(180deg,#bfe3ff 0%,#e8f6ff 45%,#fff7e6 100%)", color:"#16324a", minHeight:"100vh" }}>
      {children}</body></html>
  );
}
