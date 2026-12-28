export interface PaymentOrder {
  paymentId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
}

export interface CheckoutResult {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifiedPayment {
  id: string;
  status: string | null;
  /** The event's status after verification; `active` means the payment took effect. */
  eventStatus: string | null;
  /**
   * For an invitation payment: `published` means the page is live. A payment can be
   * `success` while this is not `published` (the name was lost while paying, say).
   */
  invitationStatus?: string | null;
}

export class PaymentError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'PaymentError';
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new PaymentError(
      typeof data?.detail === 'string' ? data.detail : 'Payment request failed.',
      response.status
    );
  }
  return data as T;
}

/**
 * Calls the app's payment routes, which relay to the API. Pricing, the signature check
 * and activating the event all happen on the API.
 */
export const paymentsService = {
  createOrder: (params: { eventId: string; plan: string; addOnIds: string[] }) =>
    post<PaymentOrder>('/api/payment/create-order', params),

  /** The price is fixed by the API. Calling this again for the same invitation returns the same open order. */
  createInvitationOrder: (invitationId: string) =>
    post<PaymentOrder>('/api/payment/create-invitation-order', { invitationId }),

  verify: (result: CheckoutResult) => post<VerifiedPayment>('/api/payment/verify', result),
};
