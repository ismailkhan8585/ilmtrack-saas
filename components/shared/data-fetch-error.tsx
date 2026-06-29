import { AlertCircle } from "lucide-react";

interface DataFetchErrorProps {
  title?: string;
  message: string;
}

export function DataFetchError({
  title = "Unable to load data",
  message,
}: DataFetchErrorProps) {
  return (
    <div
      className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
      role="alert"
    >
      <div className="flex gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm text-amber-950 dark:text-amber-100">{message}</p>
          <p className="mt-2 text-xs text-amber-900 dark:text-amber-200">
            Check DATABASE_URL in .env, run{" "}
            <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">
              npx prisma db push
            </code>{" "}
            and{" "}
            <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">
              npm run db:seed
            </code>
            , then refresh the page.
          </p>
        </div>
      </div>
    </div>
  );
}
