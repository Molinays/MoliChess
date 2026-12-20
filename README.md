# MoliChess

App di scacchi per Windows, in italiano: bot da 100 a 3200 Elo, partite online, revisione delle mosse, puzzle, aperture e un percorso di studio.

## Scaricare

Dalla pagina [Releases](https://github.com/Molinays/MoliChess/releases):

- `portable.exe`: si avvia senza installare; i dati restano nella cartella `MoliChess-dati` accanto al file.
- `setup.exe`: installer.

Serve WebView2, già presente su Windows 10 e 11 aggiornati. Per giocare online serve la stessa versione su entrambi i PC.

## Compilare

Serve Node.js e Rust (toolchain GNU).

```powershell
npm install
npx tauri build
npm run portable
```

Licenze e provenienza delle risorse: [LICENSES.md](LICENSES.md).
