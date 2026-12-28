import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Frown } from "lucide-react";
import { invitationsService } from "@/lib/api/invitations.service";
import type { PublicInvitation } from "@/types/api/invitations.types";
import type { InviteData } from "@/assets/templates/core/types";
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata";
import { buildThemeData } from "@/assets/templates/core/sampleData";
import { logger } from "@/lib/logger";
import { siteConfig } from "@/lib/site";
import { Button } from "@/components/atoms/Button";
import { PublicInviteView } from "@/components/organisms/invitations/PublicInviteView";

interface PublicInvitePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublicInvitePageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const invite = await invitationsService.getPublic(slug);
    const title =
      invite.content.headline ||
      `${invite.content.honorees.primaryName} Digital Invitation`;
    const description =
      invite.content.subheadline ||
      invite.content.invitationMessage ||
      "You are cordially invited to celebrate with us.";

    return {
      title: `${title} | Yaadein`,
      description,
      robots: {
        index: false,
        follow: false,
      },
      openGraph: {
        title: `${title} | Yaadein`,
        description,
        url: `${siteConfig.url}/i/${slug}`,
        siteName: "Yaadein",
        type: "website",
        images: invite.assets.photoUrl ? [{ url: invite.assets.photoUrl }] : undefined,
      },
    };
  } catch {
    return {
      title: "Invitation | Yaadein",
      robots: {
        index: false,
        follow: false,
      },
    };
  }
}

function InvitationNotFoundScreen() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary gap-6 p-8 text-center">
      <Frown className="h-16 w-16 text-text-muted" strokeWidth={1.5} />
      <div className="flex flex-col gap-2 max-w-sm">
        <h1 className="font-display font-semibold text-2xl text-text-primary">
          Invitation not found
        </h1>
        <p className="text-text-secondary text-sm">
          This digital invitation does not exist, has expired, or is no longer published.
        </p>
      </div>
      <Button variant="primary" asChild>
        <Link href="/">Create your own invitation &rarr;</Link>
      </Button>
    </main>
  );
}

export default async function PublicInvitePage({ params }: PublicInvitePageProps) {
  const { slug } = await params;

  let invite: PublicInvitation;
  try {
    invite = await invitationsService.getPublic(slug);
  } catch (err) {
    logger.warn(`Public invitation not found for slug "${slug}":`, err);
    return <InvitationNotFoundScreen />;
  }

  const template =
    TEMPLATE_METADATA.find((t) => t.id === invite.templateId) ??
    TEMPLATE_METADATA[0];

  const base = buildThemeData(template.category, invite.templateId);

  const data: InviteData = {
    ...base,
    ...invite.content,
    language: invite.language,
    primaryDateISO:
      invite.content.primaryDateISO || base.primaryDateISO,
    honorees: {
      ...base.honorees,
      ...invite.content.honorees,
      photoUrl: invite.assets.photoUrl || undefined,
    },
    yaadeinGallery: {
      ...base.yaadeinGallery,
      ...invite.content.yaadeinGallery,
      eventSlug: invite.galleryEventSlug || "",
      guestPin: invite.galleryPin || undefined,
      showPin: Boolean(invite.galleryPin),
    },
    story: invite.content.story
      ? {
          ...invite.content.story,
          galleryUrls: invite.assets.galleryUrls || [],
        }
      : base.story,
  };

  return <PublicInviteView templateId={invite.templateId} data={data} />;
}
