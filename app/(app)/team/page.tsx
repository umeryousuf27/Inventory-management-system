import { Mail, Phone, Lock } from "lucide-react";
import { getTeam, requireSession } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { MemberControls } from "@/components/team/member-controls";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}

export default async function TeamPage() {
  const [{ user }, team] = await Promise.all([requireSession(), getTeam()]);
  const privileged = user.role === "owner" || user.role === "manager";

  return (
    <>
      <PageHeader title="Team" sub={`${team.length} members`} />
      <div className="p-5 md:p-8">
        {!privileged && (
          <p className="mb-4 inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" /> Contact details are visible to owners and managers only.
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((m) => {
            const isSelf = m.id === user.id;
            const canSeeContact = privileged || isSelf;
            return (
              <Card key={m.id} className={m.is_active ? "" : "opacity-60"}>
                <CardContent className="pt-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-rail font-mono text-sm font-semibold text-rail-foreground">
                      {initials(m.full_name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="truncate font-semibold">{m.full_name}</h2>
                        {isSelf && <span className="font-mono text-[10px] uppercase text-muted-foreground">you</span>}
                      </div>
                      <Badge variant={m.role === "member" ? "secondary" : "default"} className="mt-1 capitalize">{m.role}</Badge>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 text-sm">
                    {canSeeContact ? (
                      <>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{m.email ?? "—"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{m.phone ?? "—"}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                        <Lock className="h-3.5 w-3.5" /> Contact hidden
                      </div>
                    )}
                  </div>

                  {privileged && !isSelf && (
                    <div className="mt-4 border-t border-border pt-3">
                      <MemberControls id={m.id} role={m.role} isActive={m.is_active} />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
