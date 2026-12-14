function productionOrigin(value?: string) {
  if (!value || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")) return null;
  try {
    const url = new URL(value);
    url.hostname = url.hostname.replace(/^www\./, "");
    if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash ||
        url.username || url.password || url.port ||
        !/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(url.hostname) ||
        /(?:^|\.)(?:vercel\.app|localhost)$/.test(url.hostname)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const canonicalOrigin = productionOrigin(process.env.NEXT_PUBLIC_SITE_URL);
