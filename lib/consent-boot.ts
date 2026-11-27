/**
 * Runs inline in <head> before the first paint, before any JavaScript bundle loads.
 *  1. Sets <html data-consent> so CSS can show or hide the cookie banner at once.
 *  2. Sets <html data-js> and marks each photo frame `data-loaded` as soon as
 *     its photo has downloaded (or failed), so CSS can fade it in over its
 *     blurred preview (components/site/photo.tsx). Load events don't bubble,
 *     so one capture listener on the document sees every image.
 *  3. Sets <html data-intro> when the homepage intro should play (components/site/site-intro.tsx):
 *     on the homepage, once per browsing session; never with reduced motion, data saver, 2G,
 *     "reduced data", in a background tab or for automated browsers. data-intro="lite" on low-spec
 *     devices and 3G (no blur or textures). It preloads the logo, and skips the intro if the page's
 *     JavaScript hasn't taken over within 2.5 seconds; a click or Escape ends it sooner.
 */
export const CONSENT_BOOT_SCRIPT =
  "try{var d=document.documentElement,m=document.cookie.match(/(?:^|;\\s*)ceaz_consent=(accepted|rejected)/);d.dataset.consent=m?m[1]:'unset';d.dataset.js='';" +
  "var f=function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('photo-main')&&t.parentNode)t.parentNode.setAttribute('data-loaded','')};" +
  "document.addEventListener('load',f,true);document.addEventListener('error',f,true)}catch(e){}" +
  // Intro: skipped on data saver, 2G, "reduced data", a background tab or reduced motion; a "lite"
  // version (no blur or textures) on low-memory or low-core devices and 3G.
  "try{var c=navigator.connection||{},et=c.effectiveType||'',mm=function(q){return matchMedia(q).matches};" +
  "if(location.pathname==='/'&&!navigator.webdriver&&!c.saveData&&!/2g$/.test(et)&&document.visibilityState!=='hidden'&&!sessionStorage.getItem('ceaz_intro')&&!mm('(prefers-reduced-motion: reduce)')&&!mm('(prefers-reduced-data: reduce)')){" +
  "var D=document.documentElement,E=function(){if(window.__ceazIntro)return;delete D.dataset.intro;try{sessionStorage.setItem('ceaz_intro','1')}catch(x){}};" +
  "D.dataset.intro=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||et==='3g'?'lite':'';" +
  // Fetch the logo straight away, so the animation never starts with pieces missing.
  "var L=document.createElement('link');L.rel='preload';L.as='image';L.href='/brand/ceaz-logo-white.png';document.head.appendChild(L);" +
  // If the page's JavaScript hasn't taken over within 2.5s (slow connection), skip the intro rather than
  // keep people looking at a still screen. A click or Escape ends it sooner.
  "setTimeout(E,2500);document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('.ceaz-intro'))E()},true);" +
  "document.addEventListener('keydown',function(e){if(e.key==='Escape')E()},true)}}catch(e){}"
