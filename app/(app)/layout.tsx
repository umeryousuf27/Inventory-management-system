import { requireSession } from "@/lib/data";
import { AppShell } from "@/components/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, org } = await requireSession();
  return (
    <AppShell org={org.name} userName={user.full_name} role={user.role}>
      {children}
    </AppShell>
  );
}
