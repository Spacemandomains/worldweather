import { paidRoute } from "@/lib/x402";
import { weatherHandler } from "@/lib/services/weather";
export const { POST, GET } = paidRoute("weather-001", weatherHandler("weather-001", 0.01));
