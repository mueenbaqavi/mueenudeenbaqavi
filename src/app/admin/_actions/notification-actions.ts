"use server";

import { revalidatePath } from "next/cache";
import {
  NOTIFICATION_SETTINGS_KEY,
  normalizeNotificationConfig,
  type SiteNotificationConfig,
} from "@/lib/notification";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

export type NotificationActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function saveNotificationAction(
  _prevState: NotificationActionState,
  formData: FormData
): Promise<NotificationActionState> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) {
      return { status: "error", message: "Please sign in before saving notification settings." };
    }

    const adminClient = createSupabaseAdminClient();

    const payloadRaw = formData.get("payload");
    if (typeof payloadRaw !== "string") {
      return { status: "error", message: "Invalid notification payload." };
    }

    const parsed = JSON.parse(payloadRaw) as Partial<SiteNotificationConfig>;
    const normalized = normalizeNotificationConfig(parsed);

    const { error } = await adminClient
      .from("site_settings")
      .upsert(
        {
          key: NOTIFICATION_SETTINGS_KEY,
          value: {
            enabled: normalized.enabled,
            imageUrl: normalized.imageUrl,
            heading: normalized.heading,
            subHeading: normalized.subHeading,
            details: normalized.details,
            boysButton: normalized.boysButton,
            girlsButton: normalized.girlsButton,
          },
          updated_by: authData.user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

    if (error) {
      return { status: "error", message: `Failed to save notification: ${error.message}` };
    }

    revalidatePath("/");
    revalidatePath("/admin/notifications");

    return {
      status: "success",
      message: normalized.enabled
        ? "Notification saved and enabled on website."
        : "Notification saved (currently turned OFF).",
    };
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Failed to save notification settings.",
    };
  }
}
