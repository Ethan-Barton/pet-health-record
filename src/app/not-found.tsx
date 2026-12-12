import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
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
