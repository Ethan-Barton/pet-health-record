import type { Metadata } from "next";
import { setRemindersEnabled } from "@/app/actions/sharing";
import { ActionButton } from "@/components/form";
import { BellIcon, ShieldIcon } from "@/components/icons";
import { Badge, Card, CardHeader, DefinitionList, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth/current-user";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Settings" description="Your account and how we keep in touch." />
      <Card>
        <CardHeader title="Account" icon={<ShieldIcon className="size-[18px]" />} />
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
          description="One email a week before vaccines and repeat medications are due."
          icon={<BellIcon className="size-[18px]" />}
          action={
            <Badge tone={user.remindersEnabled ? "green" : "neutral"}>
              {user.remindersEnabled ? "On" : "Off"}
            </Badge>
          }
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
