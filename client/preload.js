// 게임 화면에서 쓸 수 있는 프로그램 기능 몇 가지만 열어 둔다 (파일·인터넷 권한은 주지 않음)
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('RA_CLIENT', {
  version: process.env.RA_VERSION || '',
  quit: () => ipcRenderer.send('ra:quit'),
  fullscreen: () => ipcRenderer.send('ra:fullscreen'),
  home: () => ipcRenderer.send('ra:home'),
});
