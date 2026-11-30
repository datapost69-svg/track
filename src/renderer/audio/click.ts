/** Local Web Audio click for the BPM player. No files and no network. */
export class BeatClicker {
  private ctx: AudioContext | null = null;
  muted = false;
  visualOnly = false;

  setPrefs(p: { muted?: boolean; visualOnly?: boolean }) {
    if (p.muted != null) this.muted = p.muted;
    if (p.visualOnly != null) this.visualOnly = p.visualOnly;
  }

  click() {
    if (this.muted || this.visualOnly) return;
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx ??= new AC();
      const ctx = this.ctx as AudioContext;
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 1000;
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    } catch {
      /* AudioContext can be missing or blocked; the visual pulse still runs. */
    }
  }

  close() {
    try { void this.ctx?.close(); } catch { /* already closed */ }
    this.ctx = null;
  }
}
