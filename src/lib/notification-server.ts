import {
  NOTIFICATION_SETTINGS_KEY,
  defaultNotificationConfig,
  normalizeNotificationConfig,
  type SiteNotificationConfig,
} from "@/lib/notification";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function getSiteNotificationConfig(): Promise<SiteNotificationConfig> {
  try {
    const adminClient = createSupabaseAdminClient();
    const { data, error } = await adminClient
      .from("site_settings")
      .select("value, updated_at")
      .eq("key", NOTIFICATION_SETTINGS_KEY)
      .maybeSingle();

    if (error || !data?.value) {
      return defaultNotificationConfig;
    }

    return normalizeNotificationConfig({
      ...(data.value as Record<string, unknown>),
      updatedAt: data.updated_at,
    });
  } catch {
    return defaultNotificationConfig;
  }
}
