import { logInAsDemo } from "@/app/actions/auth";
import { SubmitButton } from "./form";

export function DemoButton({ className }: { className?: string }) {
  return (
    <form action={logInAsDemo}>
      <SubmitButton
        variant="secondary"
        pendingLabel="Opening demo…"
        className={className ?? "px-5 py-2.5"}
      >
        Try the demo
      </SubmitButton>
    </form>
  );
}
