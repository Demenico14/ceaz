/**
 * Runs inline in <head> before the first paint, before any JavaScript bundle loads.
 *  1. Sets <html data-consent> so CSS can show or hide the cookie banner at once.
 *  2. Sets <html data-js> and marks each photo frame `data-loaded` as soon as
 *     its photo has downloaded (or failed), so CSS can fade it in over its
 *     blurred preview (components/site/photo.tsx). Load events don't bubble,
 *     so one capture listener on the document sees every image.
 *  3. Sets <html data-intro> when the homepage intro should play (components/site/site-intro.tsx):
 *     on the homepage, once per browsing session, never with reduced motion or for automated browsers.
 */
export const CONSENT_BOOT_SCRIPT =
  "try{var d=document.documentElement,m=document.cookie.match(/(?:^|;\\s*)ceaz_consent=(accepted|rejected)/);d.dataset.consent=m?m[1]:'unset';d.dataset.js='';" +
  "var f=function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('photo-main')&&t.parentNode)t.parentNode.setAttribute('data-loaded','')};" +
  "document.addEventListener('load',f,true);document.addEventListener('error',f,true)}catch(e){}" +
  "try{if(location.pathname==='/'&&!navigator.webdriver&&!sessionStorage.getItem('ceaz_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro=''}catch(e){}"
