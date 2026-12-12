import Link from "next/link";

export default function ShareNotFound() {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="text-xl font-semibold">This link isn&apos;t active</h1>
      <p className="mt-2 text-stone-600">
        It may have expired or been revoked by the owner. Ask them for a new link.
      </p>
      <Link
        href="/"
        className="text-brand-700 mt-6 inline-block text-sm font-medium hover:underline"
      >
        Go to the home page
      </Link>
    </div>
  );
}
