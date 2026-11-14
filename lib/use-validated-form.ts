"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import type { ZodType } from "zod"
import { ELAPSED_FIELD, fieldErrors, HONEYPOT_FIELD, initialFormState, type FormState } from "@/lib/schemas/common"

type Action = (prev: FormState, formData: FormData) => Promise<FormState>

/**
 * Shared form behaviour:
 *  - validates in the browser with the same zod schema the server uses;
 *  - submits through the server action (works before JavaScript loads, too);
 *  - or, when NEXT_PUBLIC_FORMS_ENDPOINT is set (static hosting), POSTs JSON there;
 *  - moves focus to the first error or to the success message;
 *  - stores nothing in the browser.
 */
export function useValidatedForm(
  formName: string,
  schema: ZodType,
  action: Action,
  options: {
    /** Called with the names of invalid fields after a failed submit, e.g. to jump to the right step. */
    onInvalid?: (fields: string[]) => void
  } = {},
) {
  const [serverState, formAction, serverPending] = useActionState(action, initialFormState)
  const [clientErrors, setClientErrors] = useState<Record<string, string> | null>(null)
  const [externalState, setExternalState] = useState<FormState | null>(null)
  const [externalPending, setExternalPending] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)

  const [touched, setTouched] = useState<Set<string>>(new Set())
  const state = externalState ?? serverState
  const errors = clientErrors ?? state.fieldErrors ?? {}
  const pending = serverPending || externalPending

  const onInvalid = options.onInvalid
  useEffect(() => {
    if (state.status === "success" || (state.status === "error" && !state.fieldErrors)) statusRef.current?.focus()
    else if (state.status === "error" && state.fieldErrors) {
      onInvalid?.(Object.keys(state.fieldErrors))
      focusFirstErrorSoon(formRef.current)
    }
  }, [state, onInvalid])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget)
    const raw: Record<string, string> = {}
    for (const [k, v] of data.entries()) if (typeof v === "string") raw[k] = v
    const parsed = schema.safeParse(raw)
    if (!parsed.success) {
      e.preventDefault()
      const errs = fieldErrors(parsed.error)
      setClientErrors(errs)
      onInvalid?.(Object.keys(errs))
      focusFirstErrorSoon(formRef.current)
      return
    }
    setClientErrors(null)

    const endpoint = process.env.NEXT_PUBLIC_FORMS_ENDPOINT
    if (endpoint) {
      e.preventDefault()
      setExternalPending(true)
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: formName,
          honeypot: raw[HONEYPOT_FIELD] ?? "",
          elapsedMs: Number(raw[ELAPSED_FIELD]) || null,
          data: parsed.data,
        }),
      })
        .then(async (res) => {
          const body = (await res.json().catch(() => ({}))) as { reference?: string }
          setExternalState(
            res.ok
              ? { status: "success", reference: body.reference }
              : {
                  status: "error",
                  message: "Sorry, we could not send this. Please try again or email us.",
                  values: raw,
                },
          )
        })
        .catch(() => setExternalState({ status: "error", message: "No connection. Please try again.", values: raw }))
        .finally(() => setExternalPending(false))
    }
    // Otherwise the browser continues to the server action.
  }

  function currentErrors(): Record<string, string> {
    if (!formRef.current) return {}
    const raw: Record<string, string> = {}
    for (const [k, v] of new FormData(formRef.current).entries()) if (typeof v === "string") raw[k] = v
    const parsed = schema.safeParse(raw)
    return parsed.success ? {} : fieldErrors(parsed.error)
  }

  /**
   * Validate a field as soon as the visitor leaves it, but only ADD errors here.
   * Errors are cleared while typing (onInput), never on blur, so the layout
   * doesn't shift under the pointer between mouse-down and mouse-up on a button.
   */
  function onBlur(e: React.FocusEvent<HTMLFormElement>) {
    const field = e.target as unknown as HTMLInputElement
    const name = field.name
    if (!name || name === HONEYPOT_FIELD || !formRef.current) return
    const value = field.type === "checkbox" ? (field.checked ? "on" : "") : field.value
    if (!touched.has(name) && !value) return // don't nag before they've typed anything
    setTouched((prev) => new Set(prev).add(name))
    const message = currentErrors()[name]
    if (message) setClientErrors((prev) => ({ ...(prev ?? {}), [name]: message }))
  }

  /** Clear a field's error as soon as its value becomes valid. */
  function onInput(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as unknown as HTMLInputElement).name
    if (!name || !(clientErrors ?? state.fieldErrors ?? {})[name]) return
    if (!currentErrors()[name]) {
      setClientErrors((prev) => {
        const next = { ...(prev ?? state.fieldErrors ?? {}) }
        delete next[name]
        return next
      })
    }
  }

  /**
   * Checks only the given fields (one step of a multi-step form).
   * Shows their errors and returns true when they are all valid.
   */
  function validateFields(fields: string[]): boolean {
    if (!formRef.current) return true
    const raw: Record<string, string> = {}
    for (const [k, v] of new FormData(formRef.current).entries()) if (typeof v === "string") raw[k] = v
    const parsed = schema.safeParse(raw)
    const all = parsed.success ? {} : fieldErrors(parsed.error)
    setTouched((prev) => new Set([...prev, ...fields]))
    setClientErrors((prev) => {
      const next = { ...(prev ?? {}) }
      for (const f of fields) {
        if (all[f]) next[f] = all[f]
        else delete next[f]
      }
      return next
    })
    const ok = fields.every((f) => !all[f])
    if (!ok) focusFirstErrorSoon(formRef.current)
    return ok
  }

  /** Current values of the form, e.g. for a review step. */
  function readValues(): Record<string, string> {
    const raw: Record<string, string> = {}
    if (formRef.current)
      for (const [k, v] of new FormData(formRef.current).entries()) if (typeof v === "string") raw[k] = v
    return raw
  }

  return {
    state,
    errors,
    pending,
    formAction,
    onSubmit,
    onBlur,
    onInput,
    validateFields,
    readValues,
    formRef,
    statusRef,
    values: state.values ?? {},
  }
}

/** Focus the first invalid field once React has shown it (it may sit in a step that is about to open). */
function focusFirstErrorSoon(form: HTMLFormElement | null) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()),
  )
}
