"use client";

import { useEffect } from "react";

/* Paginile fără intro: navbar-ul și logo-ul apar direct.
   Scriptul inline rulează înainte de prima afișare (fără „flash”),
   efectul acoperă navigarea din aplicație (fără reîncărcare). */
export default function IntroDone() {
  useEffect(() => {
    document.documentElement.dataset.intro = "done";
  }, []);
  return <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.dataset.intro="done"' }} />;
}
