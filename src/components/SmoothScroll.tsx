"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/traffic";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const privatePage = path === "/admin";
  useEffect(() => {
    if (privatePage) return;
    track("view");
    function click(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link) return;
      if (link.hostname === "wa.me") track("whatsapp");
      if (link.protocol === "tel:") track("call");
    }
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [path, privatePage]);
  if (privatePage) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.09, anchors: { offset: -72 }, autoRaf: true }}>
      {children}
    </ReactLenis>
  );
}
