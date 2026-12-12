import { logInAsDemo } from "@/app/actions/auth";
import { SubmitButton } from "./form";

export function DemoButton({
  className,
  label = "Try the demo",
  variant = "secondary",
}: {
  className?: string;
  label?: string;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <form action={logInAsDemo}>
      <SubmitButton
        variant={variant}
        pendingLabel="Opening demo…"
        className={className ?? "px-5 py-2.5"}
      >
        {label}
      </SubmitButton>
    </form>
  );
}
