import Link from "next/link";
import { getProjects, getItems } from "@/lib/data";
import { stockLevel } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS_LABEL: Record<string, string> = { active: "Active", on_hold: "On hold", completed: "Completed" };

export default async function ProjectsPage() {
  const [projects, items] = await Promise.all([getProjects(), getItems()]);

  return (
    <>
      <PageHeader title="Projects" sub={`${projects.length} projects`}>
        <ProjectDialog />
      </PageHeader>

      <div className="p-5 md:p-8">
        {projects.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No projects yet. Create one to group your inventory.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => {
              const its = items.filter((i) => i.project_id === p.id);
              const low = its.filter((i) => stockLevel(i) !== "ok").length;
              return (
                <Card key={p.id}>
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold">{p.name}</h2>
                        {p.location && <p className="truncate text-sm text-muted-foreground">{p.location}</p>}
                      </div>
                      <Badge variant={p.status === "active" ? "default" : "secondary"}>{STATUS_LABEL[p.status] ?? p.status}</Badge>
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <div className="font-mono text-sm text-muted-foreground tnum">
                        {its.length} items{low > 0 && <span className="text-destructive"> · {low} low</span>}
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/inventory?project=${p.id}`} className="font-mono text-[10px] uppercase tracking-wider text-primary hover:underline">View stock</Link>
                        <ProjectDialog project={p} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
