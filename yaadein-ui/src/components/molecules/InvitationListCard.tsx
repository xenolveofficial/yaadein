"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarDays,
  ExternalLink,
  Copy,
  Check,
  Globe,
  Hourglass,
  ArrowRight,
  Edit,
} from "lucide-react";
import { toast } from "sonner";
import type { InvitationListItem } from "@/types/api/invitations.types";
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata";
import { Card, CardContent } from "@/components/atoms/Card";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { siteConfig } from "@/lib/site";

export interface InvitationListCardProps {
  invitation: InvitationListItem;
  className?: string;
}

export function InvitationListCard({ invitation, className }: InvitationListCardProps) {
  const [copied, setCopied] = React.useState(false);
  const template = TEMPLATE_METADATA.find((t) => t.id === invitation.templateId);

  const formattedDate = invitation.eventDate
    ? new Date(invitation.eventDate).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Date not set";

  const formattedExpiry = invitation.expiresAt
    ? new Date(invitation.expiresAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const statusVariant =
    invitation.status === "published"
      ? "live"
      : invitation.status === "pending_payment"
      ? "premium"
      : invitation.status === "unpublished"
      ? "error"
      : "default";

  const statusLabel =
    invitation.status === "published"
      ? "Live"
      : invitation.status === "pending_payment"
      ? "Pending Payment"
      : invitation.status === "unpublished"
      ? "Unpublished"
      : "Draft";

  const publicUrl = invitation.slug
    ? `${siteConfig.url}/i/${invitation.slug}`
    : null;

  const handleCopyLink = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success("Invitation link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Card className={className}>
      <CardContent className="p-5 flex flex-col h-full gap-4 bg-surface-primary">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="default" className="capitalize text-xs">
                {template?.category || "Invitation"}
              </Badge>
              <Badge variant={statusVariant}>{statusLabel}</Badge>
            </div>
            <h3 className="font-heading text-lg font-bold text-text-primary leading-snug line-clamp-1 mt-1">
              {template?.name || invitation.templateId}
            </h3>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col gap-2 text-xs text-text-secondary">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-text-muted shrink-0" />
            <span>{formattedDate}</span>
          </div>
          {invitation.slug && (
            <div className="flex items-center gap-1.5 font-mono text-text-muted truncate">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">/i/{invitation.slug}</span>
            </div>
          )}
        </div>

        {/* Public link copy box if published */}
        {invitation.status === "published" && publicUrl && (
          <div className="flex items-center justify-between p-2.5 bg-surface-secondary/60 rounded-lg border border-border/60 text-xs">
            <span className="truncate font-mono text-text-secondary select-all mr-2">
              {publicUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="text-brand-primary hover:text-brand-primary-hover p-1 transition-colors"
              title="Copy link"
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        )}

        {/* Expiry Bar / Footer */}
        <div className="mt-auto pt-3 border-t border-border flex items-center justify-between text-xs">
          {formattedExpiry ? (
            <div className="flex items-center gap-1.5 text-text-muted font-medium">
              <Hourglass className="h-3.5 w-3.5 shrink-0" />
              <span>Expires: {formattedExpiry}</span>
            </div>
          ) : (
            <span className="text-text-muted">Draft</span>
          )}

          <div className="flex items-center gap-2">
            {invitation.status === "published" && invitation.slug && (
              <Button variant="ghost" size="sm" asChild className="h-8 px-2.5">
                <Link href={`/i/${invitation.slug}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />
                  View
                </Link>
              </Button>
            )}
            <Button variant="primary" size="sm" asChild className="h-8 px-3">
              <Link href={`/dashboard/invitations/${invitation.id}`}>
                <Edit className="h-3.5 w-3.5 mr-1" />
                Edit
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
