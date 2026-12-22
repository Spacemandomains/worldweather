import { paidRoute } from "@/lib/x402";
import { weatherHandler } from "@/lib/services/weather";
export const { POST, GET } = paidRoute("weather-002", weatherHandler("weather-002", 0.02));
