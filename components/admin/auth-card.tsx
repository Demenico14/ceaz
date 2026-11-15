import Image from "next/image"

/** Centred card for sign-in screens. */
export function AuthCard({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-ws-side px-5 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex items-center gap-2.5">
          <Image src="/brand/ceaz-mark.png" alt="" width={32} height={32} className="rounded" />
          <span className="font-semibold">CEAZ website content</span>
        </div>
        <div className="rounded-xl bg-ws-page p-7 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.14)]">
          <h1 className="text-2xl font-bold tracking-[-0.01em]">{title}</h1>
          {intro && <p className="mt-1.5 text-[15px] text-ws-muted">{intro}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  )
}

export const authInput =
  "mt-1.5 block min-h-11 w-full rounded-md border border-ws-line bg-ws-page px-3 text-[15px] transition-colors hover:border-ws-faint focus:border-primary"
