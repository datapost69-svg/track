// Small line icons (1.6px stroke, 24 grid). Local SVG only.
const S = (p: { size?: number; children: any }) => (
  <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{p.children}</svg>
);
export const Icon: Record<string, (p: { size?: number }) => any> = {
  nutrition: (p) => <S {...p}><path d="M4 11h16a8 8 0 0 1-16 0Z" /><path d="M9 7c0-1.5 1-2 1-3.5M13 7c0-1.5 1-2 1-3.5" /></S>,
  fitness: (p) => <S {...p}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></S>,
  sexual: (p) => <S {...p}><path d="M12 20s-7-4.3-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.5C19 15.7 12 20 12 20Z" /><path d="M12 8v4" /></S>,
  lifestyle: (p) => <S {...p}><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /><path d="M12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2Z" /></S>,
  custom: (p) => <S {...p}><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="2.5" /></S>,
  today: (p) => <S {...p}><rect x="4" y="5" width="16" height="15" rx="4" /><path d="M8 3v4M16 3v4M4 10h16" /></S>,
  week: (p) => <S {...p}><rect x="4" y="4" width="6" height="6" rx="2" /><rect x="14" y="4" width="6" height="6" rx="2" /><rect x="4" y="14" width="6" height="6" rx="2" /><rect x="14" y="14" width="6" height="6" rx="2" /></S>,
  insights: (p) => <S {...p}><path d="M4 19c3-1 4-7 7-7s3 4 5 4 3-6 4-9" /><path d="M4 4v15h16" /></S>,
  libraries: (p) => <S {...p}><path d="M5 4h4v16H5zM10 4h4v16h-4z" /><path d="M15.5 5l3.7-1 2.3 15-3.7 1z" /></S>,
  items: (p) => <S {...p}><path d="M4 8l8-4 8 4-8 4z" /><path d="M4 8v8l8 4 8-4V8M12 12v8" /></S>,
  body: (p) => <S {...p}><circle cx="12" cy="5.5" r="2.5" /><path d="M8 21l1-8-3-4h12l-3 4 1 8" /></S>,
  history: (p) => <S {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" /><path d="M4 4v4.5h4.5M12 8v4l3 2" /></S>,
  settings: (p) => <S {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5" /></S>,
  goals: (p) => <S {...p}><path d="M5 20V4M5 4h11l-2 4 2 4H5" /></S>,
  wardrobe: (p) => <S {...p}><path d="M12 5a2 2 0 1 1 2 2c-1 0-2 .8-2 2l8 5.5c.8.6.4 1.5-.5 1.5h-15c-.9 0-1.3-.9-.5-1.5L12 9" /></S>,
  photos: (p) => <S {...p}><rect x="3" y="5" width="8" height="14" rx="2.5" /><rect x="13" y="5" width="8" height="14" rx="2.5" /><path d="M5 16l2-3 2 3M15 16l2-4 2 4" /></S>,
  moon: (p) => <S {...p}><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" /></S>,
  steps: (p) => <S {...p}><path d="M8 14c-2 0-3-2-3-4.5S6 4 8 4s2.5 2 2.5 4.5S10 14 8 14ZM16 20c-2 0-2.5-2-2.5-4.5S14 10 16 10s3 2.5 3 5-1 5-3 5Z" /></S>,
};
export function TrackIcon({ kind, size }: { kind: string; size?: number }) { const I = Icon[kind] ?? Icon.custom; return <I size={size} />; }

/** Soft blob illustration for empty states. */
export function EmptyArt({ seed = 0 }: { seed?: number }) {
  const r = (n: number) => 30 + ((seed * 37 + n * 13) % 14);
  return (
    <svg width="96" height="64" viewBox="0 0 96 64" aria-hidden>
      <defs><linearGradient id={`g${seed}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--t-sexual)" /><stop offset="1" stopColor="var(--t-nutrition)" /></linearGradient></defs>
      <path d={`M${r(1)} 10 C ${70} ${4}, ${92} ${22}, ${78} ${40} S ${40} ${66}, ${18} ${50} S ${8} ${14}, ${r(1)} 10Z`} fill={`url(#g${seed})`} opacity=".55" />
      <circle cx="70" cy="18" r="6" fill="var(--t-lifestyle)" opacity=".8" />
      <circle cx="24" cy="46" r="3.5" fill="var(--accent)" opacity=".5" />
      <path d="M30 34 q 9 -8 18 0 t 18 0" stroke="var(--accent)" strokeWidth="1.6" fill="none" opacity=".55" strokeLinecap="round" />
    </svg>
  );
}
export function Empty({ text, seed }: { text: string; seed?: number }) { return <div className="empty"><EmptyArt seed={seed} /><div>{text}</div></div>; }
