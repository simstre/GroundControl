import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const pathname = req.nextUrl.pathname;
  const isLanding = pathname === "/";
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isAuthApi = pathname.startsWith("/api/auth");
  const isWebhook = pathname.startsWith("/api/webhooks");
  const isOnboarding = pathname === "/onboarding";
  const isInvitePage = pathname.startsWith("/invite/");
  const isDemo = pathname.startsWith("/demo/");
  const isCron = pathname.startsWith("/api/cron");
  const isPrivacy = pathname === "/privacy";

  if (isAuthApi || isWebhook || isDemo || isCron || isPrivacy) return NextResponse.next();

  // Landing page: public for visitors, redirect logged-in users to app
  if (isLanding || isAuthPage) {
    if (isLoggedIn) {
      const activeClubId = (req.auth as any)?.user?.activeClubId;
      return NextResponse.redirect(
        new URL(activeClubId ? "/dashboard" : "/onboarding", req.url)
      );
    }
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    // Allow invite pages to show (they handle auth internally)
    if (isInvitePage) return NextResponse.next();
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Logged in but no active club — redirect to onboarding
  // (except if already on onboarding or invite page)
  if (!isOnboarding && !isInvitePage) {
    const activeClubId = (req.auth as any)?.user?.activeClubId;
    if (!activeClubId) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
