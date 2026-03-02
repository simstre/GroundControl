"use server";

import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";

export async function createCheckoutSession(
  plan: string
): Promise<{ url: string | null }> {
  const ctx = await requirePermission(PERMISSIONS.BILLING_MANAGE);

  // Find or create Stripe customer
  let payment = await prisma.payment.findFirst({
    where: { clubId: ctx.clubId },
  });

  let customerId = payment?.stripeCustomerId;

  if (!customerId) {
    const club = await prisma.club.findUnique({ where: { id: ctx.clubId } });
    const customer = await getStripe().customers.create({
      metadata: { clubId: ctx.clubId },
      name: club?.name || "Club",
    });
    customerId = customer.id;

    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { stripeCustomerId: customerId },
      });
    } else {
      payment = await prisma.payment.create({
        data: {
          clubId: ctx.clubId,
          stripeCustomerId: customerId,
          status: "inactive",
          plan: "",
        },
      });
    }
  }

  // Create a checkout session
  // NOTE: You need to create actual price IDs in your Stripe dashboard
  // and reference them here. This uses a placeholder.
  const priceId = process.env.STRIPE_PRO_PRICE_ID || "price_placeholder";

  const session = await getStripe().checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXTAUTH_URL}/settings/billing?success=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/settings/billing?cancelled=true`,
    metadata: { clubId: ctx.clubId },
  });

  return { url: session.url };
}

export async function createPortalSession(): Promise<{ url: string | null }> {
  const ctx = await requirePermission(PERMISSIONS.BILLING_MANAGE);

  const payment = await prisma.payment.findFirst({
    where: { clubId: ctx.clubId },
  });

  if (!payment?.stripeCustomerId) {
    throw new Error("No billing account found");
  }

  const session = await getStripe().billingPortal.sessions.create({
    customer: payment.stripeCustomerId,
    return_url: `${process.env.NEXTAUTH_URL}/settings/billing`,
  });

  return { url: session.url };
}

export async function getBillingStatus(clubId: string) {
  const payment = await prisma.payment.findFirst({
    where: { clubId },
    orderBy: { createdAt: "desc" },
  });

  return payment;
}
