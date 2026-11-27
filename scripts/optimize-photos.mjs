/**
 * Shrinks the site's photos to the largest size any page shows them at, so
 * pages stay light on phone data. Matters most for a static export (plain
 * shared hosting), where photos are sent exactly as stored; on a Node server
 * the image optimiser also starts from a smaller file.
 *
 *   pnpm optimize:photos
 *
 * - Photos in public/images (and subfolders): at most 1280px wide, JPEG
 *   quality 78 (mozjpeg). The widest photo on the site is about 600px on
 *   screen, so 1280 covers sharp (2×) screens.
 * - Photos in public/images/wide/ (shown about 1050px wide, e.g. the Who is
 *   covered? carousel): at most 2048px wide.
 * - The first time a photo is shrunk, the untouched original is copied to
 *   assets/photo-originals/ (not published). Already small photos are skipped.
 *
 * Run `pnpm placeholders` afterwards if any photo was added or replaced.
 */
import { copyFile, mkdir, readdir, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const MAX_WIDTH = 1280
const WIDE_MAX_WIDTH = 2048
const QUALITY = 78

const root = path.resolve(import.meta.dirname, "..")
const dir = path.join(root, "public/images")
const backup = path.join(root, "assets/photo-originals")
const files = (await readdir(dir, { recursive: true }))
  .map((f) => f.split(path.sep).join("/"))
  .filter((f) => /\.jpe?g$/i.test(f))
  .sort()

let saved = 0
for (const file of files) {
  const src = path.join(dir, file)
  const before = (await stat(src)).size
  const max = file.startsWith("wide/") ? WIDE_MAX_WIDTH : MAX_WIDTH
  const { width = 0 } = await sharp(src).metadata()
  if (width <= max && before < (max === MAX_WIDTH ? 250_000 : 450_000)) continue

  const out = await sharp(src)
    .rotate() // respect camera orientation before metadata is dropped
    .resize({ width: max, withoutEnlargement: true })
    .jpeg({ quality: QUALITY, mozjpeg: true, progressive: true })
    .toBuffer()
  if (out.length >= before) continue

  const original = path.join(backup, file)
  await mkdir(path.dirname(original), { recursive: true })
  try {
    await stat(original)
  } catch {
    await copyFile(src, original)
  }
  await writeFile(src, out)
  saved += before - out.length
  console.log(`${file}: ${Math.round(before / 1024)} KB → ${Math.round(out.length / 1024)} KB`)
}
console.log(files.length ? `Saved ${Math.round(saved / 1024)} KB.` : "No photos found.")
