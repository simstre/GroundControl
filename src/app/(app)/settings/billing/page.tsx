import { requirePermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/lib/permissions";
import { BillingDashboard } from "@/components/settings/billing-dashboard";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const ctx = await requirePermission(PERMISSIONS.BILLING_MANAGE);

  const payment = await prisma.payment.findFirst({
    where: { clubId: ctx.clubId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <BillingDashboard
      payment={
        payment
          ? {
              status: payment.status,
              plan: payment.plan,
              amount: payment.amount,
              currency: payment.currency,
              currentPeriodEnd: payment.currentPeriodEnd?.toISOString() || null,
            }
          : null
      }
    />
  );
}
