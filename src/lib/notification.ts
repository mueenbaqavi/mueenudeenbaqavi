export type NotificationWhatsAppButton = {
  enabled: boolean;
  label: string;
  whatsappNumber: string;
  whatsappMessage: string;
};

export type SiteNotificationConfig = {
  enabled: boolean;
  imageUrl: string;
  heading: string;
  subHeading: string;
  details: string;
  boysButton: NotificationWhatsAppButton;
  girlsButton: NotificationWhatsAppButton;
  updatedAt?: string;
};

export const NOTIFICATION_SETTINGS_KEY = "site_notification";

export const defaultNotificationConfig: SiteNotificationConfig = {
  enabled: false,
  imageUrl: "",
  heading: "",
  subHeading: "",
  details: "",
  boysButton: {
    enabled: false,
    label: "Message for Boys",
    whatsappNumber: "",
    whatsappMessage: "",
  },
  girlsButton: {
    enabled: false,
    label: "Message for Girls",
    whatsappNumber: "",
    whatsappMessage: "",
  },
};

export function normalizeNotificationConfig(raw: unknown): SiteNotificationConfig {
  if (!raw || typeof raw !== "object") {
    return defaultNotificationConfig;
  }

  const data = raw as Partial<SiteNotificationConfig>;
  return {
    enabled: Boolean(data.enabled),
    imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : "",
    heading: typeof data.heading === "string" ? data.heading : "",
    subHeading: typeof data.subHeading === "string" ? data.subHeading : "",
    details: typeof data.details === "string" ? data.details : "",
    boysButton: {
      enabled: Boolean(data.boysButton?.enabled),
      label:
        typeof data.boysButton?.label === "string" && data.boysButton.label.trim()
          ? data.boysButton.label
          : defaultNotificationConfig.boysButton.label,
      whatsappNumber:
        typeof data.boysButton?.whatsappNumber === "string"
          ? data.boysButton.whatsappNumber
          : "",
      whatsappMessage:
        typeof data.boysButton?.whatsappMessage === "string"
          ? data.boysButton.whatsappMessage
          : "",
    },
    girlsButton: {
      enabled: Boolean(data.girlsButton?.enabled),
      label:
        typeof data.girlsButton?.label === "string" && data.girlsButton.label.trim()
          ? data.girlsButton.label
          : defaultNotificationConfig.girlsButton.label,
      whatsappNumber:
        typeof data.girlsButton?.whatsappNumber === "string"
          ? data.girlsButton.whatsappNumber
          : "",
      whatsappMessage:
        typeof data.girlsButton?.whatsappMessage === "string"
          ? data.girlsButton.whatsappMessage
          : "",
    },
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : undefined,
  };
}

export function buildWhatsAppUrl(number: string, message?: string): string {
  const digits = number.replace(/[^\d]/g, "");
  if (!digits) return "#";
  const text = message?.trim() ? `?text=${encodeURIComponent(message.trim())}` : "";
  return `https://wa.me/${digits}${text}`;
}
