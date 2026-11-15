/**
 * Reading progress for long pages (agreements, conditions, articles, legal
 * text): a thin clay line under the header that fills as you scroll.
 *
 * Put <LongRead /> anywhere on a page to switch it on. The bar itself is
 * rendered once in the layout (<ReadingProgressBar />), outside <main>, and is
 * pure CSS (a scroll-driven animation): no JavaScript, and browsers without
 * support simply don't show it. See "Reading progress" in globals.css.
 */
export function LongRead() {
  return <span hidden data-long-read="" />
}

export function ReadingProgressBar() {
  return <div aria-hidden className="reading-progress" />
}
