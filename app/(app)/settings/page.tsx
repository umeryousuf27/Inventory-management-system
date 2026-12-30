import { requireSession } from "@/lib/data";
import { CATEGORIES, UNITS } from "@/lib/constants";
import { PageHeader } from "@/components/page-header";
import { OrgForm } from "@/components/settings/org-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function SettingsPage() {
  const { user, org } = await requireSession();
  const canEdit = user.role === "owner" || user.role === "manager";

  return (
    <>
      <PageHeader title="Settings" sub={org.slug} />
      <div className="grid max-w-3xl gap-6 p-5 md:p-8">
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Organization</CardTitle>
            <CardDescription>Your store&rsquo;s profile. Workspace key: <span className="font-mono">{org.slug}</span></CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <OrgForm name={org.name} canEdit={canEdit} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Categories</CardTitle>
            <CardDescription>System categories used across inventory.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-5">
            {CATEGORIES.map((c) => <Badge key={c} variant="secondary" className="capitalize">{c}</Badge>)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Units</CardTitle>
            <CardDescription>Units of measure available when adding items.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-5">
            {UNITS.map((u) => <Badge key={u} variant="outline">{u}</Badge>)}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
