export function track(event: "view" | "whatsapp" | "call") {
  if (navigator.doNotTrack === "1") return;
  // o afișare pe pagină per sesiune de navigare: cifre mai oneste și mai puține scrieri
  if (event === "view") {
    try {
      const key = "mt-v:" + location.pathname;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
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
