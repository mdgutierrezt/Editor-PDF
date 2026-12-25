const { app, BrowserWindow, Menu, shell, protocol, net } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, 'web');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let win;
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('app', r => {
    const f = path.normalize(path.join(ROOT, decodeURIComponent(new URL(r.url).pathname)));
    if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(f).toString());
  });
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 860, minWidth: 380, minHeight: 500, backgroundColor: '#d5dbe0', title: 'Unir PDF', icon: path.join(__dirname, 'icon.ico'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  // al descargar se abre «Guardar como»
  win.webContents.session.on('will-download', (e, item) => item.setSaveDialogOptions({ defaultPath: path.join(app.getPath('downloads'), item.getFilename()) }));
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadURL('app://unir/index.html');
});
app.on('window-all-closed', () => app.quit());
