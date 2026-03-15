"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { handleSignOut } from "@/lib/actions/auth-actions";

interface SignOutButtonProps {
  variant?: "ghost" | "default" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export function SignOutButton({ variant = "ghost", size = "default", className }: SignOutButtonProps) {
  return (
    <form action={handleSignOut}>
      <Button
        type="submit"
        variant={variant}
        size={size}
        className={className}
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign Out
      </Button>
    </form>
  );
}
