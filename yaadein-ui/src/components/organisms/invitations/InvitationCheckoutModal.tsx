"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Globe, Lock, MessageCircle, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import * as Dialog from "@radix-ui/react-dialog";
import {
  paymentsService,
  PaymentError,
  type CheckoutResult,
} from "@/lib/api/payments.service";
import {
  loadRazorpayScript,
  type RazorpayCheckoutResponse,
} from "@/lib/payment/razorpay";
import { siteConfig } from "@/lib/site";
import { Button } from "@/components/atoms/Button";

export interface InvitationCheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invitationId: string;
  slug: string | null;
  templateName: string;
  isPublished: boolean;
  userEmail?: string;
  userName?: string;
  onSuccess: () => void;
}

export function InvitationCheckoutModal({
  open,
  onOpenChange,
  invitationId,
  slug,
  templateName,
  isPublished,
  userEmail,
  userName,
  onSuccess,
}: InvitationCheckoutModalProps) {
  const [loading, setLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const publicUrl = slug ? `${siteConfig.url}/i/${slug}` : "";

  const handleCopy = async () => {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleWhatsAppShare = () => {
    if (!publicUrl) return;
    const text = encodeURIComponent(
      `You are cordially invited! Please view our digital invitation: ${publicUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handlePayAndPublish = async () => {
    if (!slug) {
      toast.error("Please set a valid URL name before publishing.");
      return;
    }

    setLoading(true);
    try {
      await loadRazorpayScript();
      const Razorpay = window.Razorpay;
      if (!Razorpay) throw new Error("Payment gateway could not be loaded.");

      const order = await paymentsService.createInvitationOrder(invitationId);

      const verify = async (response: RazorpayCheckoutResponse) => {
        const result: CheckoutResult = {
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        };

        try {
          const verified = await paymentsService.verify(result);
          if (verified.invitationStatus !== "published") {
            throw new Error(
              "Payment was received, but your invitation could not be published automatically. Please check with support."
            );
          }
          toast.success("Payment verified! Your invitation is now LIVE!");
          onSuccess();
        } catch (err) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Could not confirm payment. Please contact support."
          );
        } finally {
          setLoading(false);
        }
      };

      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        name: "Yaadein",
        description: `Digital Invitation - ${templateName}`,
        order_id: order.orderId,
        prefill: {
          name: userName,
          email: userEmail,
        },
        handler: (response) => void verify(response),
        theme: { color: "#C4622D" },
        modal: {
          ondismiss: () => {
            setLoading(false);
            toast.info("Payment cancelled.");
          },
        },
      });

      checkout.on("payment.failed", (res) => {
        toast.error(res.error?.description ?? "Payment failed. Please try again.");
      });

      checkout.open();
    } catch (err) {
      setLoading(false);
      toast.error(
        err instanceof PaymentError || err instanceof Error
          ? err.message
          : "Failed to initiate payment."
      );
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-surface-primary p-6 shadow-elevated border border-border">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-primary" />
              <Dialog.Title className="font-heading text-lg font-bold text-text-primary">
                {isPublished ? "Your Invitation is Live!" : "Publish Digital Invitation"}
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded-lg p-1 text-text-muted hover:bg-surface-secondary hover:text-text-primary transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="sr-only">
            {isPublished
              ? "Share your live digital invitation link with your guests"
              : "Review pricing and publish your luxury digital invitation webpage"}
          </Dialog.Description>

          {isPublished ? (
            <div className="py-6 space-y-5">
              <div className="flex flex-col items-center text-center gap-2">
                <div className="h-12 w-12 rounded-full bg-success/10 text-success flex items-center justify-center">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-base font-bold text-text-primary">
                  Invitation is Live & Active
                </h3>
                <p className="text-xs text-text-secondary max-w-xs">
                  Your luxury invitation webpage is live at your custom link and stays online until 180 days after your event.
                </p>
              </div>

              {/* Link copy box */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-surface-secondary border border-border text-xs">
                <span className="font-mono text-text-primary truncate select-all mr-2">
                  {publicUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-brand-primary font-bold hover:underline shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={handleWhatsAppShare}
                  leftIcon={<MessageCircle className="h-4 w-4" />}
                >
                  WhatsApp
                </Button>
                <Button variant="primary" fullWidth asChild leftIcon={<ExternalLink className="h-4 w-4" />}>
                  <Link href={`/i/${slug}`} target="_blank" rel="noopener noreferrer">
                    Open Live
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-6 space-y-5">
              <div className="rounded-xl bg-surface-secondary/70 p-4 border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary font-medium">Template</span>
                  <span className="text-xs font-bold text-text-primary">{templateName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary font-medium">Live URL</span>
                  <span className="text-xs font-mono font-semibold text-brand-primary truncate max-w-[200px]">
                    /i/{slug || "not-set"}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-sm font-bold text-text-primary">One-time Price</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-bold text-brand-primary font-heading">
                      ₹1,499
                    </span>
                    <span className="text-[11px] text-text-muted">(Flat fee)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-text-secondary">
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  <span>Live online invitation webpage accessible on mobile and desktop</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  <span>Stays live until 180 days after your event date</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-success shrink-0 mt-0.5" />
                  <span>Unlimited text edits and updates anytime</span>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="primary"
                  fullWidth
                  size="lg"
                  isLoading={loading}
                  disabled={loading || !slug}
                  onClick={handlePayAndPublish}
                  leftIcon={<Lock className="h-4 w-4" />}
                >
                  Pay ₹1,499 & Publish
                </Button>
                {!slug && (
                  <p className="text-center text-xs text-error mt-2 font-medium">
                    Please configure your custom URL name before publishing.
                  </p>
                )}
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
