import { NextRequest, NextResponse } from 'next/server';
import { forwardToApi } from '@/lib/payment/forward';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Only the invitation id is relayed, and only if it is a UUID, because it becomes part of
// the API path. The price is set by the API and cannot be sent from here.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.invitationId !== 'string' || !UUID.test(body.invitationId)) {
    return NextResponse.json({ detail: 'A valid invitationId is required.' }, { status: 400 });
  }

  return forwardToApi(`/api/v1/invitations/${body.invitationId}/order`, {});
}
