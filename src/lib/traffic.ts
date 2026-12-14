export function track(event: "view" | "whatsapp" | "call") {
  if (navigator.doNotTrack === "1") return;
  void fetch("/api/traffic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, path: location.pathname }),
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  }).catch(() => {});
}
