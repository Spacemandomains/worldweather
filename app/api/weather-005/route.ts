import { paidRoute } from "@/lib/x402";
import { weatherHandler } from "@/lib/services/weather";
export const { POST, GET } = paidRoute("weather-005", weatherHandler("weather-005", 0.05));
