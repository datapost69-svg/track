# Running Phase Tracker on your own Windows PC

Phase Tracker is a local desktop app (Electron + React). It runs fully offline, and your data stays in a local database on your PC.

## 1. Install the tools (once)

1. **Node.js 22 LTS or newer**: download the Windows installer from https://nodejs.org and keep the default options ("Add to PATH" ticked).
2. **Git for Windows**: https://git-scm.com/download/win, default options.
3. Open a new **PowerShell** window and check both installed:
   ```powershell
   node -v
   git --version
   ```

## 2. Get the code

```powershell
cd $HOME\Documents
git clone https://github.com/datapost69-svg/track.git
cd track
```

## 3. Install dependencies

```powershell
npm install
```

If npm 11 says install scripts were blocked, run:

```powershell
npm install-scripts approve electron esbuild
node node_modules/electron/install.js
```

## 4. Run the app

```powershell
npm start
```

This builds the app and opens it. The first run walks you through setup. To import your own sexual library, use the *Sexual wellness* step, then *Import library file…* (or Settings, then Plan). The file is read once into the local database, and it's never stored in the repo or the build.

If you don't have a library file in `user-content\`, the privacy check will stop `npm start`. Use this instead:

```powershell
$env:PT_NO_LIBRARY_OK=1; npm start
```

## 5. Optional: build an installer

```powershell
$env:PT_NO_LIBRARY_OK=1; npm run dist:win
```

That creates these in `release\`:
- `PhaseTracker-0.1.0-setup.exe`: an installer, per user, no admin needed
- `PhaseTracker-0.1.0-portable.exe`: runs without installing
- `Phase Tracker-0.1.0-win.zip`

`PT_NO_LIBRARY_OK=1` lets the privacy check run when your library file isn't in `user-content\`. If you put your file at `user-content\sexual-library.txt`, leave that out and the build will check that none of its text ended up in the package.

### Smart App Control / SmartScreen

The app isn't code-signed.
- **SmartScreen** ("Windows protected your PC"): click *More info*, then *Run anyway*.
- **Smart App Control** may block unsigned apps, including the dev tools' binaries. Turning it off is your call. Check it in *Windows Security*, then *App & browser control*, then *Smart App Control settings*.

## Other commands

```powershell
npm test               # run the test suite
npm run typecheck      # TypeScript check
npm run check:offline  # scan the build for network calls
```

## Updating

```powershell
git pull
npm install
npm start
```

## Where your data lives

The local database is in `%APPDATA%\Phase Tracker\`. Back up that folder to keep your history. Deleting it resets the app.
