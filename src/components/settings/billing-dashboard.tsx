"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard } from "lucide-react";
import { createCheckoutSession, createPortalSession } from "@/lib/actions/billing-actions";

interface BillingDashboardProps {
  payment: {
    status: string;
    plan: string;
    amount: number;
    currency: string;
    currentPeriodEnd: string | null;
  } | null;
}

export function BillingDashboard({ payment }: BillingDashboardProps) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const { url } = await createCheckoutSession("pro");
      if (url) window.location.href = url;
    } catch (err: any) {
      alert(err.message || "Failed to start checkout");
    } finally {
      setLoading(false);
    }
  };

  const handleManage = async () => {
    setLoading(true);
    try {
      const { url } = await createPortalSession();
      if (url) window.location.href = url;
    } catch (err: any) {
      alert(err.message || "Failed to open billing portal");
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "active":
        return "default" as const;
      case "past_due":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Billing</CardTitle>
        </CardHeader>
        <CardContent>
          {payment && payment.status === "active" ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CreditCard className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-medium capitalize">{payment.plan} Plan</p>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusBadge(payment.status)}>
                      {payment.status}
                    </Badge>
                    {payment.currentPeriodEnd && (
                      <span className="text-xs text-muted-foreground">
                        Renews{" "}
                        {new Date(payment.currentPeriodEnd).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <Button variant="outline" onClick={handleManage} disabled={loading}>
                {loading ? "Loading..." : "Manage Subscription"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CreditCard className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="font-medium">Free Plan</p>
                  <p className="text-sm text-muted-foreground">
                    Upgrade to unlock premium features.
                  </p>
                </div>
              </div>
              <Button onClick={handleSubscribe} disabled={loading}>
                {loading ? "Loading..." : "Upgrade to Pro"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
