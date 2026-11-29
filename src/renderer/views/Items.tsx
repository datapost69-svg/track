import { useEffect, useState } from 'react';
import { call } from '../api';

export function ItemsView() {
  const [items, setItems] = useState<any[]>([]);
  const [n, setN] = useState({ name: '', category: '', minPhase: 1, size: '', sizeUnit: '' });
  const load = () => call('listItems').then(setItems);
  useEffect(() => { load(); }, []);
  const save = (it: any) => call('saveItem', it).then(load);
  const cats = [...new Set(items.map((i) => i.category))];
  return (
    <div>
      <div className="head"><h1>Items</h1><span className="muted small">{items.filter((i) => i.available).length} of {items.length} enabled · disabled items are skipped by generators</span></div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row">
          <input placeholder="New item" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} style={{ flex: 1 }} />
          <input placeholder="Category" list="cats" value={n.category} onChange={(e) => setN({ ...n, category: e.target.value })} />
          <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
          <label className="row small muted">From step <input type="number" min={1} value={n.minPhase} onChange={(e) => setN({ ...n, minPhase: +e.target.value || 1 })} style={{ width: 60 }} /></label>
          <label className="row small muted">Size <input type="number" step="any" value={n.size} onChange={(e) => setN({ ...n, size: e.target.value })} style={{ width: 70 }} /><input placeholder="unit" value={n.sizeUnit} onChange={(e) => setN({ ...n, sizeUnit: e.target.value })} style={{ width: 56 }} /></label>
          <button className="primary" onClick={() => n.name.trim() && save({ ...n, size: n.size === '' ? null : +n.size, category: n.category || 'general', available: true }).then(() => setN({ name: '', category: '', minPhase: 1, size: '', sizeUnit: '' }))}>Add</button>
        </div>
      </div>
      <div className="card">
        <table>
          <thead><tr><th style={{ width: 70 }}>Enabled</th><th>Item</th><th>Category</th><th>From step</th><th>Size</th><th>Notes</th><th></th></tr></thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id}>
                <td><input type="checkbox" checked={it.available} onChange={(e) => save({ ...it, available: e.target.checked })} /></td>
                <td>{it.name}{it.custom && <span className="small muted"> · custom</span>}</td>
                <td className="small muted">{it.category}</td>
                <td><input type="number" min={1} defaultValue={it.minPhase} key={`${it.id}-${it.minPhase}`} style={{ width: 60 }} onBlur={(e) => +e.target.value !== it.minPhase && save({ ...it, minPhase: +e.target.value || 1 })} /></td>
                <td className="row" style={{ flexWrap: 'nowrap' }}><input type="number" step="any" defaultValue={it.size ?? ''} key={`${it.id}-s${it.size}`} style={{ width: 64 }} onBlur={(e) => (e.target.value === '' ? null : +e.target.value) !== it.size && save({ ...it, size: e.target.value === '' ? null : +e.target.value })} /><input defaultValue={it.sizeUnit} key={`${it.id}-u`} placeholder="unit" style={{ width: 50 }} onBlur={(e) => e.target.value !== it.sizeUnit && save({ ...it, sizeUnit: e.target.value })} /></td>
                <td><input defaultValue={it.notes} key={`${it.id}-n`} placeholder="—" onBlur={(e) => e.target.value !== it.notes && save({ ...it, notes: e.target.value })} style={{ width: '100%' }} /></td>
                <td><button className="ghost small" onClick={() => confirm(`Remove ${it.name}? Entries that require it will stay unavailable.`) && call('deleteItem', it.id).then(load)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
