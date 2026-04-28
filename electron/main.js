const { app, BrowserWindow, shell, dialog, Menu, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');

// Determine if running in development or production
const isDev = !app.isPackaged;

// ─── Migrate userData from old "Conserto Manager" folder if needed ────────────
// productName changed from "Conserto Manager" → "Concerto Manager",
// so Electron's userData path changes too. Move the old folder to avoid data loss.
(function migrateUserDataDir() {
  try {
    const appSupport = app.getPath('appData'); // ~/Library/Application Support
    const oldDir = path.join(appSupport, 'Conserto Manager');
    const newDir = path.join(appSupport, 'Concerto Manager');
    if (fs.existsSync(oldDir) && !fs.existsSync(newDir)) {
      fs.renameSync(oldDir, newDir);
      console.log('Migrated userData: Conserto Manager → Concerto Manager');
    }
  } catch (e) {
    console.warn('userData migration skipped:', e.message);
  }
})();

// User data paths — persistent across updates
const USER_DATA = app.getPath('userData');
const DATA_DIR = path.join(USER_DATA, 'data');
const UPLOADS_DIR = path.join(USER_DATA, 'uploads');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');

// Ensure directories exist
for (const dir of [DATA_DIR, UPLOADS_DIR, BACKUPS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Expose paths via env so the server can pick them up
process.env.CONCERTO_DATA_DIR = DATA_DIR;
process.env.CONCERTO_UPLOADS_DIR = UPLOADS_DIR;
process.env.CONCERTO_IS_ELECTRON = 'true';

let mainWindow = null;
let serverPort = null;

// ─── Find a free port ────────────────────────────────────────
// Binds to 127.0.0.1 — must match the host used in server/src/index.js
function findFreePort(start = 3001) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(start, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.on('error', () => {
      if (start >= 3100) return reject(new Error('No free port found between 3001–3100'));
      resolve(findFreePort(start + 1));
    });
  });
}

// ─── Start Express server ────────────────────────────────────
async function startServer(port) {
  process.env.PORT = String(port);
  process.env.CORS_ORIGINS = isDev
    ? `http://localhost:${port},http://127.0.0.1:${port},http://localhost:5173,http://127.0.0.1:5173`
    : `http://localhost:${port},http://127.0.0.1:${port}`;

  // Require the server entry — it will start listening
  // Both dev and production use __dirname (inside asar in production),
  // so node_modules inside the asar are correctly resolved.
  const serverPath = path.join(__dirname, '..', 'server', 'src', 'index.js');

  require(serverPath);
}

// ─── Create browser window ──────────────────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Concerto Manager',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Load the app
  if (isDev) {
    // In dev, load from Vite dev server
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load from Express which serves client/dist
    mainWindow.loadURL(`http://127.0.0.1:${serverPort}`);
  }

  // Open external links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http')) shell.openExternal(url);
    return { action: 'deny' };
  });

  // DevTools shortcut — Cmd+Option+I (works in both dev and production)
  globalShortcut.register('CommandOrControl+Alt+I', () => {
    if (mainWindow) mainWindow.webContents.toggleDevTools();
  });

  mainWindow.on('closed', () => {
    globalShortcut.unregisterAll();
    mainWindow = null;
  });
}

// ─── Single instance lock ────────────────────────────────────
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      serverPort = await findFreePort(3001);
      await startServer(serverPort);

      // Small delay to let server bind
      await new Promise((r) => setTimeout(r, 500));

      createWindow();
    } catch (err) {
      dialog.showErrorBox('Startup Error', err.message);
      app.quit();
    }
  });

  app.on('window-all-closed', () => {
    app.quit();
  });

  app.on('activate', () => {
    if (mainWindow === null) createWindow();
  });
}
