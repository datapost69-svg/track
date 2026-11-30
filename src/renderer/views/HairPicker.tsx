/** Hair goal presets: pick one target style. The reference look (wolf cut) is featured. A look's two alternate styles are marked when one is set. */
export function HairPicker({ presets, value, onPick, currentCm, suggest }: { presets: any[]; value: string | null; onPick: (id: string) => void; currentCm: number | null; suggest?: { look: string; default?: string | null; alternates: string[] } | null }) {
  const alt = new Set(suggest?.alternates ?? []);
  const altNames = presets.filter((p) => alt.has(p.id)).map((p) => p.name);
  return (
    <div data-shot="hair-picker">
      <div className="small muted" style={{ marginBottom: 10 }}>Pick one target style. The haircare plan uses it for growth stages, what to ask at each trim, styling and products.{currentCm ? ` Current length: ${currentCm} cm.` : ''}{suggest && altNames.length ? ` ${suggest.look} also has ${altNames.join(' and ')} as alternates.` : ''}</div>
      <div className="tiles">
        {presets.map((p) => (
          <button key={p.id} className={`tile ${p.featured ? 'featured' : ''} ${value === p.id ? 'on' : ''}`} onClick={() => onPick(p.id)}>
            <div className="row"><HairGlyph id={p.id} /><div className="grow"><div className="gtitle" style={{ fontSize: p.featured ? 16 : 13 }}>{p.name}</div>{p.reference && <span className="badge">Your reference look</span>}{alt.has(p.id) && suggest && <span className="badge">{`Also from ${suggest.look}`}</span>}</div></div>
            <div className="small" style={{ marginTop: 6 }}>{p.summary}</div>
            <div className="tiny muted" style={{ marginTop: 6 }}>Needs about {p.targetCm} cm on top · ~{p.monthsFromShort} months from short · trim every {Math.round(p.trimEveryDays / 7)} weeks · upkeep {p.suits.upkeep}</div>
            {p.featured && <div className="tiny" style={{ marginTop: 6 }}>Suits: {p.suits.hairTypes.join(', ')} hair · {p.suits.faceShapes.join(', ')} faces</div>}
          </button>
        ))}
      </div>
    </div>
  );
}
/** Small abstract hair silhouettes per preset (decorative only). */
export function HairGlyph({ id, size = 40 }: { id: string; size?: number }) {
  const paths: Record<string, string> = {
    wolf: 'M10 26c0-10 5-16 14-16s14 6 14 16l-3 10-2-6-2 8-3-6-4 7-4-7-3 6-2-8-2 6z',
    curtain: 'M9 30c0-12 6-19 15-19s15 7 15 19l-4 4c0-8-3-13-6-15-2 3-3 3-5 3s-3 0-5-3c-3 2-6 7-6 15z',
    fringe: 'M10 28c0-11 6-17 14-17s14 6 14 17c-3-2-5-6-6-8-2 3-5 4-8 4s-6-1-8-4c-1 2-3 6-6 8z',
    bob: 'M9 34c-1-15 5-23 15-23s16 8 15 23l-4 2V22c-3-2-7-3-11-3s-8 1-11 3v14z',
    long: 'M9 42c-2-20 4-31 15-31s17 11 15 31l-4-2V22c-3-2-7-3-11-3s-8 1-11 3v18z',
    crop: 'M11 24c0-8 5-12 13-12s13 4 13 12l-3-2-2 3-3-3-3 3-3-3-3 3-2-3z',
    middle: 'M9 36c0-16 6-24 15-24s15 8 15 24l-4 1c0-10-4-16-11-20-7 4-11 10-11 20z',
    hime: 'M9 44c-1-22 5-32 15-32s16 10 15 32h-4V24H13v20zM13 22h22v4H13z',
  };
  const k = Object.keys(paths).find((x) => id.includes(x)) ?? 'crop';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ flex: 'none' }}>
      <circle cx="24" cy="28" r="10" fill="var(--soft)" />
      <path d={paths[k]} fill="color-mix(in srgb, var(--accent) 75%, var(--t-sexual))" />
    </svg>
  );
}
