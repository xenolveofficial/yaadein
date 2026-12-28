import { Suspense } from "react";
import Link from "next/link";
import { Mail, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { invitationsService } from "@/lib/api/invitations.service";
import type { InvitationListItem } from "@/types/api/invitations.types";
import { logger } from "@/lib/logger";
import { InvitationListCard } from "@/components/molecules/InvitationListCard";
import { Button } from "@/components/atoms/Button";
import { EventListSkeleton } from "@/components/atoms/Skeleton";
import { ErrorBoundary } from "@/components/atoms/ErrorBoundary";

export const metadata = {
  title: "My Invitations | Yaadein",
  description: "Manage your digital invitations and live links.",
};

async function InvitationGrid({ token }: { token: string | undefined }) {
  let invitations: InvitationListItem[] = [];
  try {
    invitations = await invitationsService.list({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      next: { revalidate: 0 },
    });
  } catch (error) {
    logger.error("Failed to list invitations:", error);
    invitations = [];
  }

  if (invitations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-12 md:p-20 text-center bg-surface-primary shadow-sm gap-6">
        <div className="h-16 w-16 rounded-full bg-brand-primary-subtle flex items-center justify-center text-brand-primary">
          <Mail className="h-8 w-8" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-2 max-w-md">
          <h2 className="font-heading text-xl font-bold text-text-primary">
            Create your first invitation
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Choose from our luxury wedding and birthday designs, customize details in minutes, and share a stunning live webpage with your guests.
          </p>
        </div>
        <Button variant="primary" asChild leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
          <Link href="/invites#catalog">Browse Templates</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {invitations.map((invitation) => (
        <InvitationListCard key={invitation.id} invitation={invitation} />
      ))}
    </div>
  );
}

export default async function InvitationsPage() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;

  return (
    <main className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-text-primary">
            My Digital Invitations
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Create, customize, and manage your live luxury invitations
          </p>
        </div>
        <Button variant="primary" asChild leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>
          <Link href="/invites#catalog">New Invitation</Link>
        </Button>
      </div>

      <ErrorBoundary>
        <Suspense fallback={<EventListSkeleton />}>
          <InvitationGrid token={token} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
