import "server-only"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import type { z } from "zod"

/**
 * Reads the JSON files the content editor (/admin) writes to content/data/
 * and checks each one against its schema (content/schema.ts). Runs only on
 * the server, at build time: every page is static.
 *
 * A file that fails its checks throws an error naming the file and the field,
 * so the build stops and the live site keeps its last good version.
 */

const DATA_DIR = path.join(process.cwd(), "content/data")

/**
 * Production builds read each file once. In development every call reads the
 * files again, so an entry saved in the local editor (`pnpm cms`) shows on the
 * next page load without restarting `pnpm dev`.
 */
const cache = new Map<string, unknown>()
function cached<T>(key: string, read: () => T): T {
  if (process.env.NODE_ENV !== "production") return read()
  if (!cache.has(key)) cache.set(key, read())
  return cache.get(key) as T
}

function fail(file: string, error: z.ZodError): never {
  const lines = error.issues.map((i) => `  - ${i.path.join(".") || "(file)"}: ${i.message}`)
  throw new Error(`Content file content/data/${file} has problems:\n${lines.join("\n")}`)
}

function readJson(file: string): unknown {
  const text = readFileSync(path.join(DATA_DIR, file), "utf8")
  try {
    return JSON.parse(text)
  } catch (e) {
    throw new Error(`Content file content/data/${file} is not valid JSON: ${(e as Error).message}`)
  }
}

/** One file per entry (news, events, documents). The file name is the entry's web address (slug). */
export function readCollection<S extends z.ZodType>(folder: string, schema: S): (z.output<S> & { slug: string })[] {
  return cached(`collection:${folder}`, () => readFolder(folder, schema))
}

function readFolder<S extends z.ZodType>(folder: string, schema: S): (z.output<S> & { slug: string })[] {
  const dir = path.join(DATA_DIR, folder)
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const slug = f.slice(0, -".json".length)
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error(
          `Content file content/data/${folder}/${f}: the file name must be lowercase letters, numbers and hyphens (it becomes the page address)`,
        )
      }
      const parsed = schema.safeParse(readJson(`${folder}/${f}`))
      if (!parsed.success) fail(`${folder}/${f}`, parsed.error)
      return Object.assign({}, parsed.data as z.output<S>, { slug })
    })
}

/** A single settings-style file (wages, FAQs, leadership). */
export function readSingle<S extends z.ZodType>(file: string, schema: S): z.output<S> {
  return cached(`file:${file}`, () => readOne(file, schema))
}

function readOne<S extends z.ZodType>(file: string, schema: S): z.output<S> {
  const parsed = schema.safeParse(readJson(file))
  if (!parsed.success) fail(file, parsed.error)
  return parsed.data as z.output<S>
}
