// Copies every file in every storage bucket from one Supabase project to
// another, keeping the same bucket and path, so stored addresses only need
// their host changed (supabase/move/rewrite-urls.sql).
//
// Run after the database has been restored into the new project (so the
// buckets exist there):
//
//   OLD_SUPABASE_URL=https://<old>.supabase.co OLD_SUPABASE_SECRET_KEY=... \
//   NEW_SUPABASE_URL=https://<new>.supabase.co NEW_SUPABASE_SECRET_KEY=... \
//   node scripts/copy-supabase-storage.mjs
//
// Safe to run again: files are overwritten, not duplicated.
import { createClient } from "@supabase/supabase-js"

const need = ["OLD_SUPABASE_URL", "OLD_SUPABASE_SECRET_KEY", "NEW_SUPABASE_URL", "NEW_SUPABASE_SECRET_KEY"]
const missing = need.filter((k) => !process.env[k])
if (missing.length) {
  console.error(`Set ${missing.join(", ")}`)
  process.exit(1)
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const from = createClient(process.env.OLD_SUPABASE_URL, process.env.OLD_SUPABASE_SECRET_KEY, opts)
const to = createClient(process.env.NEW_SUPABASE_URL, process.env.NEW_SUPABASE_SECRET_KEY, opts)

// Lists every file under a folder, walking into sub-folders.
async function listAll(bucket, prefix = "") {
  const files = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await from.storage.from(bucket).list(prefix, { limit: 1000, offset })
    if (error) throw new Error(`list ${bucket}/${prefix}: ${error.message}`)
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name
      if (item.id === null) files.push(...(await listAll(bucket, path))) // a folder
      else if (item.name !== ".emptyFolderPlaceholder") files.push({ path, type: item.metadata?.mimetype })
    }
    if (data.length < 1000) break
  }
  return files
}

const { data: buckets, error } = await from.storage.listBuckets()
if (error) throw new Error(`list buckets: ${error.message}`)

let copied = 0
let failed = 0
for (const b of buckets) {
  // Create the bucket in the new project if the restore did not bring it.
  const { error: getErr } = await to.storage.getBucket(b.id)
  if (getErr) {
    const { error: mkErr } = await to.storage.createBucket(b.id, {
      public: b.public,
      fileSizeLimit: b.file_size_limit ?? undefined,
      allowedMimeTypes: b.allowed_mime_types ?? undefined,
    })
    if (mkErr) throw new Error(`create bucket ${b.id}: ${mkErr.message}`)
    console.log(`created bucket ${b.id}`)
  }

  const files = await listAll(b.id)
  console.log(`${b.id}: ${files.length} files`)
  for (const f of files) {
    const { data: blob, error: dlErr } = await from.storage.from(b.id).download(f.path)
    if (dlErr) {
      console.error(`  ✗ download ${b.id}/${f.path}: ${dlErr.message}`)
      failed++
      continue
    }
    const { error: upErr } = await to.storage
      .from(b.id)
      .upload(f.path, blob, { upsert: true, contentType: f.type || blob.type || undefined })
    if (upErr) {
      console.error(`  ✗ upload ${b.id}/${f.path}: ${upErr.message}`)
      failed++
      continue
    }
    copied++
    console.log(`  ✓ ${b.id}/${f.path}`)
  }
}

console.log(`\nDone: ${copied} copied, ${failed} failed.`)
process.exit(failed ? 1 : 0)
