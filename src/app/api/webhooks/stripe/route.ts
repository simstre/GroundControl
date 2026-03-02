import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const clubId = session.metadata?.clubId;
        if (!clubId) break;

        await prisma.payment.updateMany({
          where: { clubId },
          data: {
            stripeSubscriptionId: (session.subscription as string) || "",
            status: "active",
            plan: "pro",
          },
        });
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object;
        const subscriptionId = (invoice as any).subscription;
        if (!subscriptionId) break;
        const subId =
          typeof subscriptionId === "string"
            ? subscriptionId
            : subscriptionId?.id;
        if (!subId) break;

        await prisma.payment.updateMany({
          where: { stripeSubscriptionId: subId },
          data: { status: "active" },
        });
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const payment = await prisma.payment.findFirst({
          where: { stripeSubscriptionId: subscription.id },
        });
        if (!payment) break;

        const periodEnd = (subscription as any).current_period_end;
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: subscription.status === "active" ? "active" : "past_due",
            currentPeriodEnd: periodEnd
              ? new Date(periodEnd * 1000)
              : undefined,
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.payment.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: { status: "cancelled" },
        });
        break;
      }
    }
  } catch (err: any) {
    console.error("Error processing webhook:", err.message);
    return NextResponse.json(
      { error: "Webhook handler error" },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}
