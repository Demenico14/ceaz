"use client"

import { useState } from "react"
import Link from "next/link"
import { checklist } from "@/content/coverage"
import { cn } from "@/lib/utils"

type Answer = "yes" | "no" | undefined

/** "Am I covered?" mini-checklist. Guidance only, nothing is stored or sent. */
export function CoverageChecklist() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({})
  const qs = checklist.questions
  const answered = qs.every((q) => answers[q.id])
  const excluded = qs.some((q) => !q.covers && answers[q.id] === "yes")
  const included = qs.some((q) => q.covers && answers[q.id] === "yes")

  let result: { tone: "yes" | "no" | "maybe"; title: string; body: React.ReactNode } | null = null
  if (answered) {
    if (excluded) {
      result = {
        tone: "no",
        title: "Probably not covered",
        body: "Your business looks like one of the exclusions in the agreement. Check the scope clause or ask the NEC to be sure.",
      }
    } else if (included) {
      result = {
        tone: "yes",
        title: "You are probably covered",
        body: (
          <>
            The catering industry agreement is likely to apply to you. Make sure you are{" "}
            <Link href="/labour-desk#nec-portals">registered with the NEC</Link> and paying at least the{" "}
            <Link href="/labour-desk/wages">minimum wages</Link> for your class.
          </>
        ),
      }
    } else {
      result = {
        tone: "maybe",
        title: "Not clear from these answers",
        body: (
          <>
            Your business may fall under another industry&apos;s agreement. <Link href="/contact">Ask CEAZ</Link> and we
            will help you check.
          </>
        ),
      }
    }
  }

  return (
    <div className="rounded-lg bg-card shadow-card p-6 lg:p-10">
      <ol className="space-y-6">
        {qs.map((q, i) => (
          <li key={q.id}>
            <fieldset>
              <legend className="mb-3 flex gap-3 leading-relaxed">
                <span className="font-semibold text-muted-foreground">{i + 1}.</span>
                {q.text}
              </legend>
              <div className="flex gap-3 pl-6">
                {(["yes", "no"] as const).map((v) => (
                  <label
                    key={v}
                    className={cn(
                      "flex min-h-11 min-w-20 cursor-pointer items-center justify-center gap-2 rounded-md border px-5 text-[15px] font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                      answers[q.id] === v
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-card hover:border-primary hover:text-primary",
                    )}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={v}
                      checked={answers[q.id] === v}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: v }))}
                      className="sr-only"
                    />
                    {v === "yes" ? "Yes" : "No"}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <div aria-live="polite" className="mt-8">
        {result ? (
          <div
            className={cn(
              "rounded-lg border p-6 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4",
              result.tone === "yes" && "border-success/40 bg-success-soft",
              result.tone === "no" && "border-border bg-muted",
              result.tone === "maybe" && "border-brand-accent/50 bg-warning-soft",
            )}
          >
            <p className="mb-2 font-semibold text-2xl">{result.title}</p>
            <p className="leading-relaxed">{result.body}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              This checklist is guidance only. The gazetted agreement decides.
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Answer all {qs.length} questions to see a result.</p>
        )}
        {Object.keys(answers).length > 0 && (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="mt-4 min-h-11 text-sm underline underline-offset-4"
          >
            Start again
          </button>
        )}
      </div>
    </div>
  )
}
