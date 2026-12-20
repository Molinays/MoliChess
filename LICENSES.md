# Licenze e provenienza delle risorse

- **Pezzi degli scacchi**: set "cburnett" di Colin M.L. Burnett (CC BY-SA 3.0 / GPL), dal pacchetto chessground.
- **Motore**: Stockfish 19 (GPLv3, testo in `public/engine/COPYING.txt`), build WebAssembly del pacchetto npm `stockfish`. Sorgenti: https://github.com/nmrugg/stockfish.js e https://github.com/official-stockfish/Stockfish
- **Avatar dei bot, avatar del profilo, coach, icone delle classificazioni, badge di fine partita, texture legno**: disegni SVG originali creati per MoliChess (`src/components/art/`).
- **Suoni**: sintetizzati in tempo reale con WebAudio (`src/lib/sound.ts`), nessun file audio di terze parti. L'utente può caricare un proprio pacchetto suoni dalle Impostazioni.
- **Bandiere**: disegni a strisce semplificati (`src/components/Flag.tsx`).
- **Online**: `nostr-tools` (MIT) per gli annunci sui relay Nostr pubblici; WebRTC del WebView per la connessione diretta; server STUN pubblici di Google e Cloudflare.

- **Video della mossa brillante** (`public/brilliant.mp4`): spezzone di terzi, i diritti restano dei rispettivi autori.

A parte questo video, nessuna risorsa (immagini, suoni, nomi, loghi) è copiata da chess.com o da altri siti. MoliChess non è affiliato a chess.com.
