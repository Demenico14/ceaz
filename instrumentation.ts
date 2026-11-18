import type { Instrumentation } from "next"

/**
 * Next.js calls this for every error on the server: pages, dashboard and form
 * actions, server routes and the sign-in gate. It emails an alert (see
 * lib/error-alerts.ts) when ALERT_EMAIL is set; the error is logged as usual
 * either way.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  // Local development shows errors on screen already.
  if (process.env.NODE_ENV !== "production") return
  const e = error as Error & { digest?: string }
  // "Not found" and redirects are normal, not failures.
  if (e?.digest?.startsWith("NEXT_") || e?.message === "NEXT_NOT_FOUND") return
  const { sendErrorAlert } = await import("./lib/error-alerts")
  const emailed = await sendErrorAlert({
    message: e?.message ?? String(error),
    name: e?.name,
    digest: e?.digest,
    method: request.method,
    path: request.path,
    routePath: context.routePath,
    routeType: context.routeType,
    environment: process.env.VERCEL_ENV ? `${process.env.VERCEL_ENV} (${process.env.VERCEL_URL ?? ""})` : undefined,
  })
  if (emailed) console.info(`[error alert] emailed about ${e?.digest ?? "an error"}`)
}
