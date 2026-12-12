import Link from "next/link";
import { PawIcon } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <span className="bg-brand-50 text-brand-600 ring-brand-100 mx-auto mb-6 grid size-14 place-items-center rounded-2xl ring-1">
        <PawIcon className="size-7" />
      </span>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-stone-600">
        That page doesn&apos;t exist, or you don&apos;t have access to it.
      </p>
      <Link
        href="/pets"
        className="text-brand-700 mt-6 inline-block text-sm font-medium hover:underline"
      >
        Back to your pets
      </Link>
    </div>
  );
}
