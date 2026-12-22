import { paidRoute } from "@/lib/x402";
import { weatherHandler } from "@/lib/services/weather";
export const { POST, GET } = paidRoute("weather-0005", weatherHandler("weather-0005", 0.005));
