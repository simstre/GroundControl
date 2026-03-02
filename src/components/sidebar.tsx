"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  MapPin,
  Calendar,
  ClipboardList,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { FieldLogo } from "@/components/field-logo";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: CalendarDays },
  { href: "/fields", label: "Fields", icon: MapPin },
  { href: "/games", label: "Games", icon: Calendar },
  { href: "/assignments", label: "Assignments", icon: ClipboardList },
  { href: "/settings", label: "Settings", icon: Settings, permission: PERMISSIONS.CLUBS_MANAGE },
];

interface SidebarProps {
  permissions: string[];
  clubName?: string;
  clubLogoUrl?: string;
}

export function Sidebar({
  permissions,
  clubName,
  clubLogoUrl,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-muted/40">
      {/* Club header */}
      <div className="flex h-16 items-center border-b px-4">
        <Link href="/dashboard" className="flex items-center gap-3 font-semibold">
          {clubLogoUrl ? (
            <img src={clubLogoUrl} alt="" className="h-8 w-8 shrink-0 rounded object-contain" />
          ) : (
            <FieldLogo className="h-8 w-8 shrink-0" />
          )}
          <span className="truncate text-lg">{clubName || "GroundControl"}</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          // Check permission-gated items
          if (item.permission && !permissions.includes(item.permission)) {
            return null;
          }
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-3 space-y-1">
        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/profile"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <User className="h-4 w-4" />
          Profile
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
