import type { Metadata } from "next";
import { setRemindersEnabled } from "@/app/actions/sharing";
import { ActionButton } from "@/components/form";
import { Card, CardHeader, DefinitionList, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Settings" />
      <Card>
        <CardHeader title="Account" />
        <DefinitionList
          items={[
            ["Name", user.name],
            ["Email", user.email],
          ]}
        />
      </Card>
      <Card>
        <CardHeader
          title="Email reminders"
          description={`One email a week before vaccines and repeat medications are due. Currently ${user.remindersEnabled ? "on" : "off"}.`}
        />
        <ActionButton
          action={setRemindersEnabled.bind(null, !user.remindersEnabled)}
          variant="secondary"
        >
          {user.remindersEnabled ? "Turn off reminders" : "Turn on reminders"}
        </ActionButton>
      </Card>
    </div>
  );
}
