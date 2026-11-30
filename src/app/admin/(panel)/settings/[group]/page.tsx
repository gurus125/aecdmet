import { notFound } from "next/navigation";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { SettingsForm } from "@/components/admin/Forms";
import { getSettings, SETTINGS_GROUPS } from "@/lib/settings";

export default async function SettingsPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const g = SETTINGS_GROUPS.find((x) => x.key === group);
  if (!g) notFound();
  const s = await getSettings();
  return (
    <>
      <PageHeader title={`Settings — ${g.label}`} description={g.description} />
      <Card>
        <SettingsForm key={group} group={group} fields={g.fields} values={s[group]} />
      </Card>
    </>
  );
}
