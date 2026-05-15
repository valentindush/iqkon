'use server';

import { polar, CREDIT_PACKS, type CreditPackId } from '@/lib/polar';
import { requireUser } from '@/lib/auth-helpers';

export async function createCheckoutAction(packId: CreditPackId): Promise<{ url: string }> {
  const user = await requireUser();
  const pack = CREDIT_PACKS[packId];

  const checkout = await polar.checkouts.create({
    products: [pack.polarProductId],
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/billing/success?checkout_id={CHECKOUT_ID}`,
    customerEmail: user.email,
    metadata: {
      userId: user.id,
      packId: pack.id,
      credits: String(pack.credits),
    },
  });

  return { url: checkout.url ?? `${process.env.NEXT_PUBLIC_APP_URL}/billing` };
}
