import { useEffect, useState } from 'react';
import { call } from './api';
import { Icon } from './icons';
import { TodayView } from './views/Today';
import { WeekView } from './views/Week';
import { InsightsView } from './views/Insights';
import { LibrariesView } from './views/Libraries';
import { ItemsView } from './views/Items';
import { BodyView } from './views/Body';
import { HistoryView } from './views/History';
import { SettingsView } from './views/Settings';
import { SetupView } from './views/Setup';
import { GoalsView } from './views/Goals';
import { WardrobeView } from './views/Wardrobe';
import { RecommendationsView } from './views/Recommendations';
import { PhotosView } from './views/Photos';

const VIEWS = [
  ['today', 'Today'], ['week', 'Week'], ['goals', 'Goals'], ['recommendations', 'Recommendations'], ['wardrobe', 'Wardrobe'], ['insights', 'Insights'], ['libraries', 'Library'], ['items', 'Items'], ['body', 'Body log'], ['photos', 'Compare'], ['history', 'History'], ['settings', 'Settings'],
] as const;

function useHash() {
  const read = () => (location.hash.replace(/^#\/?/, '') || 'today');
  const [h, setH] = useState(read());
  useEffect(() => { const f = () => setH(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h;
}
export function applyTheme(t: string) { document.documentElement.dataset.theme = t; }

export function App() {
  const hash = useHash();
  const [view, sub] = hash.split('/');
  const [setupDone, setSetupDone] = useState<boolean | null>(null);
  useEffect(() => { call('isSetupDone').then(setSetupDone); call('getAppearance').then((a: any) => applyTheme(a.theme)); }, [hash]);
  if (setupDone === null) return null;
  if (!setupDone || view === 'setup') return <SetupView onDone={() => { setSetupDone(true); location.hash = '#/today'; }} />;
  return (
    <div className="shell">
      <nav className="side">
        <div className="brand">Tracker</div>
        {VIEWS.map(([k, label]) => { const I = (Icon as any)[k] ?? (Icon as any).wardrobe; return <a key={k} href={`#/${k}`} className={view === k ? 'active' : ''}><I size={17} />{label}</a>; })}
      </nav>
      <main className="content">
        {view === 'today' && <TodayView />}
        {view === 'week' && <WeekView />}
        {view === 'goals' && <GoalsView focus={sub ? +sub : undefined} />}
        {view === 'recommendations' && <RecommendationsView />}
        {view === 'wardrobe' && <WardrobeView />}
        {view === 'photos' && <PhotosView />}
        {view === 'insights' && <InsightsView />}
        {view === 'libraries' && <LibrariesView />}
        {view === 'items' && <ItemsView />}
        {view === 'body' && <BodyView />}
        {view === 'history' && <HistoryView />}
        {view === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}
