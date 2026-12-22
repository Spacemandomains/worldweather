import { paidRoute } from "@/lib/x402";
import { briefingHandler } from "@/lib/services/weather";
export const { POST, GET } = paidRoute("briefing", briefingHandler);
