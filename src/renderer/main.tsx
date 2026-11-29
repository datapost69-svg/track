import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import 'uplot/dist/uPlot.min.css';
import { App } from './App';
import './styles.css';
createRoot(document.getElementById('root')!).render(<App />);
