"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { buildWhatsAppUrl, type SiteNotificationConfig } from "@/lib/notification";
import { Button } from "@/components/ui/button";

export function NotificationModalDialog({
  config,
  open,
  onClose,
}: {
  config: SiteNotificationConfig;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const showBoys =
    config.boysButton.enabled && config.boysButton.whatsappNumber.trim().length > 0;
  const showGirls =
    config.girlsButton.enabled && config.girlsButton.whatsappNumber.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-notification-heading"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border bg-card text-card-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center rounded-full border bg-background/90 text-foreground shadow-sm transition-colors hover:bg-muted"
        >
          <X className="size-5" />
        </button>

        {config.imageUrl && (
          <div className="w-full overflow-hidden rounded-t-2xl bg-muted/25">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={config.imageUrl}
              alt={config.heading || "Notification banner"}
              className="mx-auto block h-auto max-h-[65vh] w-full object-contain"
            />
          </div>
        )}

        <div className="space-y-4 p-5 sm:p-7">
          {config.heading && (
            <h2
              id="site-notification-heading"
              className="pr-8 text-2xl font-bold leading-snug sm:text-3xl"
            >
              {config.heading}
            </h2>
          )}

          {config.subHeading && (
            <p className="text-base font-semibold text-primary sm:text-lg">
              {config.subHeading}
            </p>
          )}

          {config.details && (
            <div className="whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
              {config.details}
            </div>
          )}

          {(showBoys || showGirls) && (
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {showBoys && (
                <a
                  href={buildWhatsAppUrl(
                    config.boysButton.whatsappNumber,
                    config.boysButton.whatsappMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#16a34a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803d]"
                >
                  <MessageCircle className="size-4 shrink-0" />
                  <span>{config.boysButton.label || "Message for Boys"}</span>
                </a>
              )}
              {showGirls && (
                <a
                  href={buildWhatsAppUrl(
                    config.girlsButton.whatsappNumber,
                    config.girlsButton.whatsappMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  <MessageCircle className="size-4 shrink-0" />
                  <span>{config.girlsButton.label || "Message for Girls"}</span>
                </a>
              )}
            </div>
          )}

          <div className="flex justify-end border-t pt-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PublicNotificationModal() {
  const pathname = usePathname();
  const [config, setConfig] = useState<SiteNotificationConfig | null>(null);
  const [open, setOpen] = useState(false);

  const isExcludedRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  useEffect(() => {
    if (isExcludedRoute) return;

    let cancelled = false;

    async function loadNotification() {
      try {
        const res = await fetch("/api/notification", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as SiteNotificationConfig;
        if (cancelled || !data.enabled) return;

        const hasContent =
          Boolean(data.imageUrl) ||
          Boolean(data.heading.trim()) ||
          Boolean(data.subHeading.trim()) ||
          Boolean(data.details.trim()) ||
          (data.boysButton.enabled && Boolean(data.boysButton.whatsappNumber.trim())) ||
          (data.girlsButton.enabled && Boolean(data.girlsButton.whatsappNumber.trim()));

        if (hasContent) {
          setConfig(data);
          setOpen(true);
        }
      } catch {
        // Silently ignore fetch errors on public pages
      }
    }

    loadNotification();
    return () => {
      cancelled = true;
    };
    // Run once per website visit (mount of RootLayout), skipping admin/login routes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isExcludedRoute || !config) return null;

  return (
    <NotificationModalDialog
      config={config}
      open={open}
      onClose={() => setOpen(false)}
    />
  );
}
