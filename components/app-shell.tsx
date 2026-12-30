"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Boxes, ArrowLeftRight, Building2, Users, Settings, Mic, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VoiceDialog } from "@/components/voice/voice-dialog";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/movements", label: "Movements", icon: ArrowLeftRight },
  { href: "/projects", label: "Projects", icon: Building2 },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];
const MOBILE = [NAV[0], NAV[1], NAV[4], NAV[5]];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppShell({
  org, userName, role, children,
}: {
  org: string; userName: string; role: string; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [voiceOpen, setVoiceOpen] = React.useState(false);

  return (
    <div className="min-h-screen md:grid md:grid-cols-[224px_1fr]">
      {/* desktop rail */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-rail px-4 py-6 text-rail-foreground md:flex">
        <Link href="/" className="flex items-baseline gap-1.5 px-2">
          <span className="text-lg font-bold tracking-tight">H&amp;D</span>
          <span className="text-primary">·</span>
          <span className="text-lg font-bold tracking-tight">Store</span>
        </Link>
        <p className="mt-2 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-rail-muted">
          Material Control
        </p>

        <nav className="mt-8 flex flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                  active ? "bg-primary text-primary-foreground font-semibold" : "text-rail-foreground/75 hover:bg-rail-foreground/10 hover:text-rail-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-rail-foreground/10 pt-4">
          <div className="px-2 font-mono text-[11px] leading-relaxed text-rail-muted">
            <div className="truncate uppercase tracking-wide text-rail-foreground/90">{org}</div>
            <div className="truncate">{userName} · {role}</div>
          </div>
          <form action="/auth/signout" method="post">
            <button className="mt-3 flex w-full items-center gap-2 rounded-md px-2 py-2 text-xs text-rail-muted transition-colors hover:bg-rail-foreground/10 hover:text-rail-foreground">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* main */}
      <div className="flex min-h-screen flex-col">
        {/* mobile top bar */}
        <header className="flex items-center justify-between border-b border-border bg-rail px-4 py-3 text-rail-foreground md:hidden">
          <div className="flex items-baseline gap-1">
            <span className="font-bold tracking-tight">H&amp;D</span>
            <span className="text-primary">·</span>
            <span className="font-bold tracking-tight">Store</span>
          </div>
          <form action="/auth/signout" method="post">
            <button className="text-rail-muted" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
          </form>
        </header>

        <main className="flex-1 pb-24 md:pb-0">{children}</main>
      </div>

      {/* floating mic — desktop */}
      <button
        onClick={() => setVoiceOpen(true)}
        aria-label="Voice entry"
        className="fixed bottom-6 right-6 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-rail transition-transform hover:scale-105 active:scale-95 md:flex"
      >
        <Mic className="h-6 w-6" />
      </button>

      {/* mobile bottom nav with center mic */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-rail text-rail-foreground md:hidden">
        {MOBILE.slice(0, 2).map(({ href, label, icon: Icon }) => (
          <MobileItem key={href} href={href} label={label} Icon={Icon} active={isActive(pathname, href)} />
        ))}
        <button
          onClick={() => setVoiceOpen(true)}
          aria-label="Voice entry"
          className="flex flex-col items-center justify-center"
        >
          <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-rail">
            <Mic className="h-6 w-6" />
          </span>
          <span className="mt-0.5 text-[10px] text-rail-muted">Add</span>
        </button>
        {MOBILE.slice(2).map(({ href, label, icon: Icon }) => (
          <MobileItem key={href} href={href} label={label} Icon={Icon} active={isActive(pathname, href)} />
        ))}
      </nav>

      <VoiceDialog open={voiceOpen} onOpenChange={setVoiceOpen} />
    </div>
  );
}

function MobileItem({ href, label, Icon, active }: { href: string; label: string; Icon: React.ComponentType<{ className?: string }>; active: boolean }) {
  return (
    <Link href={href} className={cn("flex flex-col items-center justify-center gap-1 py-2.5 text-[10px]", active ? "text-primary" : "text-rail-muted")}>
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );
}
