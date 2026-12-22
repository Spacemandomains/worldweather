import { paidRoute } from "@/lib/x402";
import { historyHandler } from "@/lib/services/weather";
export const { POST, GET } = paidRoute("history", historyHandler);
