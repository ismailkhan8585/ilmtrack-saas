import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-secondary p-6 text-center">
      <h1 className="font-display text-8xl font-bold text-brand-500">404</h1>
      <h2 className="mt-4 font-display text-2xl font-semibold">Page not found</h2>
      <p className="mt-2 text-gray-500">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600"
      >
        Go Home
      </Link>
    </div>
  );
}
