// Numărătoarea nu salvează nimic pe dispozitivul vizitatorului (nici cookie, nici sessionStorage): lista stă
// doar în memoria paginii deschise. De aceea site-ul nu are nevoie de banner de acord.
// Dacă se adaugă vreodată Google Analytics, Meta Pixel, hărți sau video încorporate, trebuie
// întâi un acord real, cu scripturile blocate până la „Accept”.
const seen = new Set<string>();

export function track(event: "view" | "whatsapp" | "call") {
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  if (navigator.doNotTrack === "1" || gpc) return;
  // o afișare pe pagină per vizită, fără reîncărcări: cifre mai oneste și mai puține scrieri
  if (event === "view") {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const reload = !seen.size && nav?.type === "reload";
    if (seen.has(location.pathname)) return;
    seen.add(location.pathname);
    if (reload) return;
  }
  void fetch("/api/traffic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, path: location.pathname }),
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  }).catch(() => {});
}
