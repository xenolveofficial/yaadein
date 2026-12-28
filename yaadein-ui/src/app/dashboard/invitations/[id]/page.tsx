import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { invitationsService } from "@/lib/api/invitations.service";
import { eventsService } from "@/lib/api/events.service";
import type { Invitation } from "@/types/api/invitations.types";
import type { Event } from "@/types/api/events.types";
import { logger } from "@/lib/logger";
import { InvitationEditorClient } from "./InvitationEditorClient";

interface InvitationEditPageProps {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Edit Invitation | Yaadein",
  description: "Customize your luxury digital invitation.",
};

export default async function InvitationEditPage({ params }: InvitationEditPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;

  if (!user || !token) {
    redirect(`/login?next=/dashboard/invitations/${encodeURIComponent(id)}`);
  }

  let invitation: Invitation;
  try {
    invitation = await invitationsService.get(id, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    logger.error("Failed to load invitation:", error);
    notFound();
  }

  let activeEvents: { id: string; name: string; slug: string }[] = [];
  try {
    const events: Event[] = await eventsService.listEvents({
      headers: { Authorization: `Bearer ${token}` },
    });
    activeEvents = events
      .filter((e) => e.status === "active")
      .map((e) => ({ id: e.id, name: e.name, slug: e.slug }));
  } catch (error) {
    logger.error("Failed to list active events:", error);
    activeEvents = [];
  }

  const userProfile = {
    email: user.email ?? "",
    name: user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Host",
  };

  return (
    <InvitationEditorClient
      initialInvitation={invitation}
      events={activeEvents}
      userEmail={userProfile.email}
      userName={userProfile.name}
    />
  );
}
