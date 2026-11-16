import type { FormState } from "@/lib/schemas/common"

/**
 * Used ONLY in a static export (NEXT_OUTPUT=export), where server actions
 * cannot run. next.config.mjs points the imports of app/actions/* here.
 * Forms then post to NEXT_PUBLIC_FORMS_ENDPOINT (see lib/use-validated-form.ts);
 * these stubs only run if that variable is missing.
 */
const unavailable = async (): Promise<FormState> => ({
  status: "error",
  message: "Online forms are not available right now. Please email ceaz.zim@gmail.com.",
})

export const submitMembership = unavailable
export const submitContact = unavailable
