import { headers } from "next/headers";

const PRODUCTION_URL = "https://ui-lab.astalife.co";

export async function getBaseUrl(): Promise<string> {
  try {
    const h = await headers();
    const host = h.get("host");
    if (!host || (!host.includes("localhost") && !host.startsWith("127.0.0.1") && host !== "ui-lab.astalife.co")) {
      return PRODUCTION_URL;
    }
    const protocol = h.get("x-forwarded-proto") ?? "https";
    return `${protocol}://${host}`;
  } catch {
    return PRODUCTION_URL;
  }
}
