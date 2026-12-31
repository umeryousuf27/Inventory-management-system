import { requireSession } from "@/lib/data";
import { PROPERTY_TYPES, UNIT_STATUSES, STATUS_LABEL, TYPE_SWATCH } from "@/lib/constants";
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
            <CardDescription>Your agency&rsquo;s profile. Workspace key: <span className="font-mono">{org.slug}</span></CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <OrgForm name={org.name} canEdit={canEdit} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Property types</CardTitle>
            <CardDescription>Types available when listing a unit.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-5">
            {PROPERTY_TYPES.map((t) => <Badge key={t} variant="secondary">{TYPE_SWATCH[t].label}</Badge>)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Statuses</CardTitle>
            <CardDescription>The availability pipeline a unit moves through.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2 pt-5">
            {UNIT_STATUSES.map((s) => <Badge key={s} variant="outline">{STATUS_LABEL[s]}</Badge>)}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
