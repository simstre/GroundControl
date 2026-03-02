"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Users, Shield, CreditCard, Globe } from "lucide-react";
import { FieldLogo } from "@/components/field-logo";

const settingsLinks = [
  { href: "/settings/club-profile", label: "Club Profile", icon: FieldLogo },
  { href: "/settings/members", label: "Members", icon: Users },
  { href: "/settings/roles", label: "Roles", icon: Shield },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
  { href: "/settings/league-sources", label: "League Sources", icon: Globe },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="w-48 shrink-0 space-y-1">
      {settingsLinks.map((link) => {
        const isActive = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <link.icon className="h-4 w-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
