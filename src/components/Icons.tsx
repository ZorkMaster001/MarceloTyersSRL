type P = { className?: string };

export const PhoneIcon = ({ className = "size-[18px]" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);

export const WaIcon = ({ className = "size-[18px]" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06a6.7 6.7 0 0 1-3.34-2.92c-.25-.43.25-.4.72-1.34.08-.17.04-.31-.02-.43l-.76-1.83c-.2-.48-.4-.41-.56-.42h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07 4.85 4.85 0 0 0 1 2.57 11.1 11.1 0 0 0 4.25 3.76c1.58.68 2.2.74 2.99.62.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.17-.48-.29z" />
  </svg>
);

const line = "fill-none stroke-current [stroke-width:2.2] [stroke-linecap:round] [stroke-linejoin:round]";

export const SvcIcons = {
  otr: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <circle cx="24" cy="24" r="19" /><circle cx="24" cy="24" r="8" />
      <path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M10.6 37.4l4.2-4.2M33.2 14.8l4.2-4.2" />
    </svg>
  ),
  truck: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <rect x="4" y="14" width="26" height="18" rx="2" /><path d="M30 20h8l6 6v6H30z" />
      <circle cx="13" cy="36" r="4" /><circle cx="36" cy="36" r="4" />
    </svg>
  ),
  loader: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <path d="M6 34h8l4-10h12l4 10h8" /><circle cx="12" cy="38" r="4" /><circle cx="36" cy="38" r="4" />
      <path d="M18 24l-2-10h10l4 10M26 14h8l4 8" />
    </svg>
  ),
  wrench: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <path d="M30 6a8 8 0 0 0-7.4 11L8 31.6a3.4 3.4 0 0 0 4.8 4.8L27.4 21.8A8 8 0 0 0 38 12l-5 5-5-1-1-5 5-5z" />
    </svg>
  ),
  patch: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <circle cx="24" cy="24" r="18" /><path d="M17 24h14M24 17v14" />
    </svg>
  ),
  van: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <path d="M4 30V14h24v16M28 20h8l8 8v2" /><circle cx="12" cy="34" r="4" /><circle cx="36" cy="34" r="4" /><path d="M16 34h16" />
    </svg>
  ),
  mount: (c: string) => (
    <svg viewBox="0 0 48 48" className={`${line} ${c}`} aria-hidden="true">
      <circle cx="24" cy="24" r="16" /><circle cx="24" cy="24" r="5" /><path d="M24 8v5M24 35v5M8 24h5M35 24h5" />
    </svg>
  ),
};
