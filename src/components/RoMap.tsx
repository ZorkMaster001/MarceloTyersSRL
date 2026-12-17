/* Harta stilizată a României: contur din coordonate reale (proiecție simplă),
   Techirghiol și Abrud legate de un traseu animat. Mică, pentru antetul secțiunii Locații. */

const RO =
  "M8.4 94.8 L29.8 90.0 L33.7 84.0 L45.7 64.0 L55.4 44.8 L59.6 34.8 L70.1 30.0 L81.2 22.0 L98.5 20.4 L112.4 21.6 L127.6 22.0 L137.4 30.8 L145.7 26.0 L165.2 21.2 L176.3 16.0 L185.4 9.2 L199.9 20.8 L206.8 36.0 L216.6 48.0 L226.3 60.8 L230.5 76.0 L226.3 96.0 L227.1 114.0 L229.1 121.2 L243.0 130.8 L269.4 126.0 L270.7 133.6 L268.8 146.0 L248.5 154.0 L241.3 173.2 L239.6 190.0 L223.5 190.0 L215.2 182.0 L202.7 175.2 L170.7 180.8 L150.4 195.2 L131.8 192.0 L115.1 192.0 L95.7 186.0 L81.8 186.0 L75.7 158.0 L69.3 152.0 L58.2 158.0 L45.7 150.0 L40.1 146.0 L40.1 132.0 L23.5 110.0 L9.6 102.0 Z";

const A = { x: 86, y: 89 }; // Abrud
const T = { x: 236, y: 176 }; // Techirghiol
const ROUTE = `M${A.x} ${A.y} Q 150 58 ${T.x} ${T.y}`;

function Pin({ x, y, label, sub, anchor, compact }: { x: number; y: number; label: string; sub: string; anchor: "start" | "end"; compact?: boolean }) {
  const dx = anchor === "start" ? 9 : -9;
  return (
    <g>
      <circle cx={x} cy={y} r={compact ? 15 : 9} className="ro-pulse fill-accent/30" />
      <circle cx={x} cy={y} r={compact ? 8 : 4.2} className="fill-accent stroke-text" strokeWidth={compact ? 3 : 1.6} />
      {!compact && <>
      <text x={x + dx} y={y - 9} textAnchor={anchor} className="fill-text text-[11.5px] font-bold">{sub}</text>
      <text x={x + dx} y={y + 3} textAnchor={anchor} className="fill-gray text-[8.5px] font-semibold">{label}</text>
      </>}
      {compact && (
        // telefon: harta e mică, așa că doar numele, mare (în unitățile hărții)
        <text x={sub === "Alba" ? x : x + 16} y={sub === "Alba" ? y - 44 : y + 44} textAnchor={sub === "Alba" ? "middle" : "end"} className="fill-text text-[30px] font-bold">
          {sub}
          <tspan x={sub === "Alba" ? x : x + 16} dy="22" className="fill-gray text-[17px] font-semibold">{label}</tspan>
        </text>
      )}
    </g>
  );
}

/* compact: versiunea mică (telefon, lângă titlu): fără etichete și fără text dedesubt */
export default function RoMap({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <figure className={`m-0 ${className}`}>
      <svg viewBox="0 0 278 202" className="h-auto w-full overflow-visible" role="img" aria-label="Harta României cu cele două puncte de lucru: județul Constanța, Str. Avram Iancu nr. 4, și județul Alba, Str. Decebal nr. 11">
        <defs>
          <pattern id="ro-dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="0.9" className="fill-text/15" />
          </pattern>
        </defs>
        <path d={RO} className="fill-white stroke-text/25" strokeWidth={compact ? 3 : 1.2} strokeLinejoin="round" />
        <path d={RO} fill="url(#ro-dots)" />
        {/* traseul: linie de bază + linie punctată care „curge” + un punct care circulă */}
        <path d={ROUTE} fill="none" className="stroke-accent/35" strokeWidth={compact ? 12 : 5} strokeLinecap="round" />
        <path d={ROUTE} fill="none" className="ro-route stroke-text" strokeWidth={compact ? 4 : 1.6} strokeLinecap="round" strokeDasharray={compact ? "10 9" : "5 5"} />
        <circle r={compact ? 7 : 3.6} className="ro-runner fill-brand-red stroke-white" strokeWidth="1.4" style={{ offsetPath: `path("${ROUTE}")` }} />
        <Pin x={A.x} y={A.y} label="Str. Decebal nr. 11" sub="Alba" anchor="end" compact={compact} />
        <Pin x={T.x} y={T.y} label="Str. Avram Iancu nr. 4" sub="Constanța" anchor="end" compact={compact} />
      </svg>
    </figure>
  );
}
