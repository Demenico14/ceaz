import { BreathingLoader } from "@/components/site/breathing-loader"

/**
 * Covers the sign-in screen with the breathing CEAZ loader while the code is
 * checked and the dashboard opens. It fades in after 300ms (loader-appear),
 * so a quick "wrong code" reply never flashes it.
 */
export function OpeningDashboard({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <div className="loader-appear fixed inset-0 z-50 grid place-items-center bg-ws-page">
      <BreathingLoader label="Opening your dashboard…" size="lg" />
    </div>
  )
}
