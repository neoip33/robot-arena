// 로봇 투기장 PC 데모: 웹 게임 파일(game/)을 창 하나에 띄우는 프로그램 (Electron)
// game/ 폴더는 build.js가 저장소의 본편 시험판 파일을 복사해서 만든다.
'use strict';
const { app, BrowserWindow, protocol, net, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const GAME = path.join(__dirname, 'game');
const HOME = 'app://game/start.html';
process.env.RA_VERSION = app.getVersion();

// file:// 주소로 열면 브라우저가 모듈·fetch를 막아서, 게임 파일을 app:// 주소로 내준다
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
// 소리가 첫 클릭 전에도 나도록 (웹에서는 브라우저가 막는 부분)
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// 오래된 그래픽 카드도 3D를 켜 보도록 (크롬이 막아 둔 목록 무시)
app.commandLine.appendSwitch('ignore-gpu-blocklist');

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 600,
    backgroundColor: '#0a1422', title: '로봇 투기장 데모', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  win.once('ready-to-show', () => win.show());
  win.loadURL(HOME);
  // 바깥 링크는 게임 창 대신 기본 브라우저로
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  // 단축키: F11 전체 화면, F1 첫 화면, F12 개발자 도구(문제 확인용)
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'F1') { win.loadURL(HOME); e.preventDefault(); }
    else if (input.key === 'F12') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const u = new URL(req.url);
    const file = path.normalize(path.join(GAME, decodeURIComponent(u.pathname)));
    if (!file.startsWith(GAME + path.sep)) return new Response('없는 파일', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  Menu.setApplicationMenu(null);
  ipcMain.on('ra:quit', () => app.quit());
  ipcMain.on('ra:fullscreen', () => win && win.setFullScreen(!win.isFullScreen()));
  ipcMain.on('ra:home', () => win && win.loadURL(HOME));
  createWindow();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
