import { contextBridge, ipcRenderer } from 'electron';
import { RENDERER_METHODS } from './ipcAllowList';
const allowed = new Set(RENDERER_METHODS);
contextBridge.exposeInMainWorld('tracker', {
  call: (method: string, ...args: any[]) => (allowed.has(method) ? ipcRenderer.invoke('api', method, args) : Promise.reject(new Error(`unknown method ${String(method)}`))),
  addPhoto: (date: string, notes: string, tags?: any) => ipcRenderer.invoke('photo:add', date, notes, tags),
  importLibrary: () => ipcRenderer.invoke('library:import'),
  deletePhoto: (id: number) => ipcRenderer.invoke('photo:delete', id),
  openData: () => ipcRenderer.invoke('data:open'),
  dataPath: () => ipcRenderer.invoke('data:path'),
  backup: () => ipcRenderer.invoke('data:backup'),
  // Shop links: only from a click (transient user activation); the main process looks the URL up in the content.
  openShop: (productId: string, offerIndex: number) => ((navigator as any).userActivation?.isActive ? ipcRenderer.invoke('shop:open', productId, offerIndex) : Promise.resolve(false)),
  copyShopLink: (productId: string, offerIndex: number) => ((navigator as any).userActivation?.isActive ? ipcRenderer.invoke('shop:copy', productId, offerIndex) : Promise.resolve(false)),
  openTutorial: (presetId: string, index: number) => ((navigator as any).userActivation?.isActive ? ipcRenderer.invoke('tutorial:open', presetId, index) : Promise.resolve(false)),
  copyTutorialLink: (presetId: string, index: number) => ((navigator as any).userActivation?.isActive ? ipcRenderer.invoke('tutorial:copy', presetId, index) : Promise.resolve(false)),
});
