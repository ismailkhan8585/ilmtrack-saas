/** Human-readable message from a failed API response (string or zod flatten). */
export async function apiErrorMessage(res: Response, fallback: string): Promise<string> {
  const body = await res.json().catch(() => ({}));
  if (typeof body.error === "string") return body.error;
  const fieldError = Object.values(body.error?.fieldErrors ?? {}).flat()[0];
  if (typeof fieldError === "string") return fieldError;
  const formError = body.error?.formErrors?.[0];
  return typeof formError === "string" ? formError : fallback;
}

export const selectClassName =
  "h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-950 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 disabled:opacity-60 dark:border-gray-600 dark:bg-slate-900 dark:text-white";
