import { useEffect, useRef, useState } from 'react';

/** Small info button with a popover explaining why an item is scheduled. */
export function Why({ text, label = 'Why', align = 'right' }: { text?: string | null; label?: string; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const f = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f);
  }, [open]);
  if (!text) return null;
  return (
    <span className="why" ref={ref}>
      <button className="why-btn" aria-label={label} title={label} data-shot="why" onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>i</button>
      {open && <span className={`why-pop ${align}`} role="tooltip">{text}</span>}
    </span>
  );
}
