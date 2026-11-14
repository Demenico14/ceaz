/**
 * Runs inline in <head> before the first paint, so the cookie banner can be
 * shown (or hidden) by CSS straight away, before any JavaScript bundle loads.
 */
export const CONSENT_BOOT_SCRIPT =
  "try{var m=document.cookie.match(/(?:^|;\\s*)ceaz_consent=(accepted|rejected)/);document.documentElement.dataset.consent=m?m[1]:'unset'}catch(e){}"
