import { NextResponse } from "next/server";
import { getSiteNotificationConfig } from "@/lib/notification-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getSiteNotificationConfig();
  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
