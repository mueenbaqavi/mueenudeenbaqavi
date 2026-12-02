"use client";

import { useActionState, useState } from "react";
import { Bell, Eye, ImageIcon, MessageCircle, Trash2, Upload } from "lucide-react";
import {
  saveNotificationAction,
  type NotificationActionState,
} from "@/app/admin/_actions/notification-actions";
import { uploadMediaAction } from "@/app/admin/_actions/media-actions";
import { compressImageToWebp, formatBytes } from "@/lib/image-compress";
import type { SiteNotificationConfig } from "@/lib/notification";
import { NotificationModalDialog } from "@/components/site/notification-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function NotificationEditorForm({
  initialValue,
}: {
  initialValue: SiteNotificationConfig;
}) {
  const [state, formAction, isPending] = useActionState<NotificationActionState, FormData>(
    saveNotificationAction,
    { status: "idle", message: "" }
  );

  const [enabled, setEnabled] = useState(initialValue.enabled);
  const [imageUrl, setImageUrl] = useState(initialValue.imageUrl);
  const [heading, setHeading] = useState(initialValue.heading);
  const [subHeading, setSubHeading] = useState(initialValue.subHeading);
  const [details, setDetails] = useState(initialValue.details);

  const [boysEnabled, setBoysEnabled] = useState(initialValue.boysButton.enabled);
  const [boysLabel, setBoysLabel] = useState(initialValue.boysButton.label);
  const [boysNumber, setBoysNumber] = useState(initialValue.boysButton.whatsappNumber);
  const [boysMessage, setBoysMessage] = useState(initialValue.boysButton.whatsappMessage);

  const [girlsEnabled, setGirlsEnabled] = useState(initialValue.girlsButton.enabled);
  const [girlsLabel, setGirlsLabel] = useState(initialValue.girlsButton.label);
  const [girlsNumber, setGirlsNumber] = useState(initialValue.girlsButton.whatsappNumber);
  const [girlsMessage, setGirlsMessage] = useState(initialValue.girlsButton.whatsappMessage);

  const [uploading, setUploading] = useState(false);
  const [uploadStats, setUploadStats] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const currentConfig: SiteNotificationConfig = {
    enabled,
    imageUrl,
    heading,
    subHeading,
    details,
    boysButton: {
      enabled: boysEnabled,
      label: boysLabel,
      whatsappNumber: boysNumber,
      whatsappMessage: boysMessage,
    },
    girlsButton: {
      enabled: girlsEnabled,
      label: girlsLabel,
      whatsappNumber: girlsNumber,
      whatsappMessage: girlsMessage,
    },
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadStats("");

    try {
      setUploading(true);
      const compressed = await compressImageToWebp(file, {
        maxDimension: 2048,
        quality: 0.82,
      });

      const formData = new FormData();
      formData.append("file", compressed.file);
      const result = await uploadMediaAction(formData);

      setImageUrl(result.url);
      setUploadStats(
        `Compressed to WebP (${compressed.width}×${compressed.height}): ${formatBytes(
          compressed.originalSize
        )} → ${formatBytes(compressed.compressedSize)}`
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <>
      <form action={formAction} className="grid gap-6">
        <input type="hidden" name="payload" value={JSON.stringify(currentConfig)} />

        {/* ON / OFF Toggle Card */}
        <Card className={enabled ? "border-primary/50 bg-primary/5" : ""}>
          <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Bell className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-bold">
                  Website Notification Status:{" "}
                  <span className={enabled ? "text-emerald-600" : "text-muted-foreground"}>
                    {enabled ? "ON" : "OFF"}
                  </span>
                </h2>
                <p className="text-sm text-muted-foreground">
                  {enabled
                    ? "The notification modal will appear each time a visitor opens the website."
                    : "The notification modal is currently hidden from website visitors."}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() => setEnabled((prev) => !prev)}
              className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${
                enabled ? "bg-emerald-600" : "bg-muted-foreground/30"
              }`}
            >
              <span
                className={`inline-block size-6 transform rounded-full bg-white shadow-sm transition-transform ${
                  enabled ? "translate-x-8" : "translate-x-1"
                }`}
              />
            </button>
          </CardContent>
        </Card>

        {/* Heading Image Card */}
        <Card>
          <CardContent className="grid gap-4 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 font-bold">
                  <ImageIcon className="size-5 text-primary" />
                  Heading Image (Auto-Compressed to WebP)
                </h3>
                <p className="text-sm text-muted-foreground">
                  Images are automatically converted &amp; compressed to WebP on upload and shown at full size in the modal.
                </p>
              </div>
              {imageUrl && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setImageUrl("");
                    setUploadStats("");
                  }}
                >
                  <Trash2 className="size-4" />
                  Remove Image
                </Button>
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 px-4 py-5 text-sm font-medium transition-colors hover:bg-muted/50">
              <Upload className="size-4 text-primary" />
              <span>{uploading ? "Compressing to WebP & Uploading..." : "Choose Heading Image to Upload"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={handleImageUpload}
              />
            </label>

            {uploadStats && (
              <p className="text-xs font-medium text-emerald-700">{uploadStats}</p>
            )}
            {uploadError && (
              <p className="text-xs font-medium text-destructive">{uploadError}</p>
            )}

            {imageUrl && (
              <div className="overflow-hidden rounded-xl border bg-muted/20 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Notification heading preview"
                  className="mx-auto block h-auto max-h-[480px] w-full object-contain rounded-lg"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Text Content Card */}
        <Card>
          <CardContent className="grid gap-5 pt-6">
            <h3 className="font-bold">Notification Content</h3>

            <div className="space-y-2">
              <label className="text-sm font-semibold">Heading</label>
              <Input
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Enter main heading..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold">Sub Heading</label>
              <Input
                value={subHeading}
                onChange={(e) => setSubHeading(e.target.value)}
                placeholder="Enter sub heading (optional)..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold">Details</label>
              <Textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={5}
                placeholder="Enter notification details..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Optional WhatsApp Redirect Buttons */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Boys WhatsApp Button */}
          <Card>
            <CardContent className="grid gap-4 pt-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-bold">
                  <MessageCircle className="size-5 text-emerald-600" />
                  Boys WhatsApp Button (Optional)
                </h3>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={boysEnabled}
                    onChange={(e) => setBoysEnabled(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Enable
                </label>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Button Label</label>
                <Input
                  value={boysLabel}
                  onChange={(e) => setBoysLabel(e.target.value)}
                  placeholder="e.g. Message for Boys"
                  disabled={!boysEnabled}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">WhatsApp Number</label>
                <Input
                  value={boysNumber}
                  onChange={(e) => setBoysNumber(e.target.value)}
                  placeholder="e.g. 919496343397"
                  disabled={!boysEnabled}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Pre-filled WhatsApp Message</label>
                <Textarea
                  value={boysMessage}
                  onChange={(e) => setBoysMessage(e.target.value)}
                  rows={3}
                  placeholder="Optional default message for boys..."
                  disabled={!boysEnabled}
                />
              </div>
            </CardContent>
          </Card>

          {/* Girls WhatsApp Button */}
          <Card>
            <CardContent className="grid gap-4 pt-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-bold">
                  <MessageCircle className="size-5 text-primary" />
                  Girls WhatsApp Button (Optional)
                </h3>
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={girlsEnabled}
                    onChange={(e) => setGirlsEnabled(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Enable
                </label>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Button Label</label>
                <Input
                  value={girlsLabel}
                  onChange={(e) => setGirlsLabel(e.target.value)}
                  placeholder="e.g. Message for Girls"
                  disabled={!girlsEnabled}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">WhatsApp Number</label>
                <Input
                  value={girlsNumber}
                  onChange={(e) => setGirlsNumber(e.target.value)}
                  placeholder="e.g. 919496343397"
                  disabled={!girlsEnabled}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Pre-filled WhatsApp Message</label>
                <Textarea
                  value={girlsMessage}
                  onChange={(e) => setGirlsMessage(e.target.value)}
                  rows={3}
                  placeholder="Optional default message for girls..."
                  disabled={!girlsEnabled}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Message & Actions */}
        {state.status !== "idle" && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm font-medium ${
              state.status === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-destructive/30 bg-destructive/10 text-destructive"
            }`}
          >
            {state.message}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye className="size-4" />
            Preview Modal
          </Button>
          <Button type="submit" size="lg" disabled={isPending || uploading}>
            {isPending ? "Saving..." : "Save Notification"}
          </Button>
        </div>
      </form>

      <NotificationModalDialog
        config={currentConfig}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
}
