"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Boxes, ArrowLeftRight, Building2, Users, Settings, Mic, LogOut,
  PanelLeftClose, PanelLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VoiceDialog } from "@/components/voice/voice-dialog";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/movements", label: "Activity", icon: ArrowLeftRight },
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
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <div className={cn("min-h-screen md:grid", collapsed ? "md:grid-cols-[64px_1fr]" : "md:grid-cols-[240px_1fr]")}>
      {/* desktop rail */}
      <aside className={cn(
        "sticky top-0 hidden h-screen flex-col border-r border-rail-foreground/8 bg-rail py-5 text-rail-foreground md:flex",
        collapsed ? "items-center px-2" : "px-3",
      )}>
        <div className={cn("flex items-center", collapsed ? "justify-center" : "justify-between px-3")}>
          {!collapsed && (
            <Link href="/" className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold tracking-tight">H&amp;D</span>
              <span className="text-primary">·</span>
              <span className="text-base font-semibold tracking-tight">Store</span>
            </Link>
          )}
          <button
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-7 w-7 items-center justify-center rounded-md text-rail-muted transition-colors hover:bg-rail-foreground/8 hover:text-rail-foreground"
          >
            {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className={cn("flex flex-col gap-0.5", collapsed ? "mt-6" : "mt-7")}>
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex items-center rounded-lg py-2 text-[13px] transition-colors",
                  collapsed ? "justify-center px-0" : "gap-3 px-3",
                  active
                    ? "bg-rail-foreground/10 text-rail-foreground font-medium"
                    : "text-rail-muted hover:bg-rail-foreground/6 hover:text-rail-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                {!collapsed && label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-rail-foreground/8 pt-4">
          {!collapsed && (
            <div className="px-3 text-[12px] leading-relaxed text-rail-muted">
              <div className="truncate font-medium text-rail-foreground/90">{org}</div>
              <div className="truncate">{userName} · {role}</div>
            </div>
          )}
          <form action="/auth/signout" method="post">
            <button
              title={collapsed ? "Sign out" : undefined}
              className={cn(
                "mt-3 flex w-full items-center rounded-lg py-2 text-[12px] text-rail-muted transition-colors hover:bg-rail-foreground/6 hover:text-rail-foreground",
                collapsed ? "justify-center px-0" : "gap-2 px-3",
              )}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} /> {!collapsed && "Sign out"}
            </button>
          </form>
        </div>
      </aside>

      {/* main */}
      <div className="flex min-h-screen flex-col">
        {/* mobile top bar */}
        <header className="flex items-center justify-between border-b border-border bg-rail px-4 py-3 text-rail-foreground md:hidden">
          <Link href="/" className="flex items-baseline gap-1">
            <span className="text-sm font-semibold tracking-tight">H&amp;D</span>
            <span className="text-primary">·</span>
            <span className="text-sm font-semibold tracking-tight">Store</span>
          </Link>
          <form action="/auth/signout" method="post">
            <button className="text-rail-muted" aria-label="Sign out"><LogOut className="h-4 w-4" strokeWidth={1.5} /></button>
          </form>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 pb-24 md:pb-0">{children}</main>
      </div>

      {/* floating mic — desktop */}
      <button
        onClick={() => setVoiceOpen(true)}
        aria-label="Voice entry"
        className="fixed bottom-6 right-6 z-30 hidden h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/90 active:scale-[0.97] md:flex"
      >
        <Mic className="h-5 w-5" />
      </button>

      {/* mobile bottom nav with center mic */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-rail-foreground/8 bg-rail text-rail-foreground md:hidden">
        {MOBILE.slice(0, 2).map(({ href, label, icon: Icon }) => (
          <MobileItem key={href} href={href} label={label} Icon={Icon} active={isActive(pathname, href)} />
        ))}
        <button
          onClick={() => setVoiceOpen(true)}
          aria-label="Voice entry"
          className="flex flex-col items-center justify-center"
        >
          <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <Mic className="h-5 w-5" />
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
