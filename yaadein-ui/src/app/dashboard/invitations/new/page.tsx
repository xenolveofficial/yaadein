import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { invitationsService } from "@/lib/api/invitations.service";
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata";
import { logger } from "@/lib/logger";

interface NewInvitationPageProps {
  searchParams: Promise<{ template?: string }>;
}

export default async function NewInvitationPage({ searchParams }: NewInvitationPageProps) {
  const { template } = await searchParams;
  const templateId =
    template && TEMPLATE_METADATA.some((t) => t.id === template)
      ? template
      : TEMPLATE_METADATA[0].id;

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;

  let invitationId: string | null = null;
  try {
    const invitation = await invitationsService.create(
      { templateId },
      { headers: token ? { Authorization: `Bearer ${token}` } : {} }
    );
    invitationId = invitation.id;
  } catch (err) {
    logger.error("Failed to create invitation draft:", err);
  }

  if (invitationId) {
    redirect(`/dashboard/invitations/${invitationId}`);
  }

  redirect("/invites#catalog");
}
