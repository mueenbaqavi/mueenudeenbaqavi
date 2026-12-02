import { PageHero } from "@/components/sections/page-hero";
import { NotificationEditorForm } from "@/components/admin/notification-editor-form";
import { getSiteNotificationConfig } from "@/lib/notification-server";
import { createMetadata } from "@/lib/site";

export const metadata = createMetadata({
  title: "Notifications",
  path: "/admin/notifications",
});

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const config = await getSiteNotificationConfig();

  return (
    <>
      <PageHero
        title="Notification Panel"
        description="Configure the popup modal shown to website visitors, including WebP banner image, heading, details, optional Boys/Girls WhatsApp buttons, and ON/OFF toggle."
      />
      <section className="container py-10">
        <NotificationEditorForm initialValue={config} />
      </section>
    </>
  );
}
