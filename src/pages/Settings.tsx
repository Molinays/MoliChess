import { Board } from '../components/Board';
import { DEFAULT_PROFILE, cleanGames, cleanProfile, cleanSettings, gamesStore, profileStore, settingsStore, useSettings, type Settings } from '../lib/storage';
import { play, setSoundPack, soundPack, SOUND_KINDS, type SoundKind } from '../lib/sound';
import { PROFILE_AVATARS } from '../components/art/avatars';
import { svgSrc } from '../components/art/svg';
import { COUNTRIES, Flag } from '../components/Flag';
import { avatarThumb, profileAvatarSrc, resizeAvatar } from '../lib/avatar';
import { useEffect, useState } from 'react';
import { BRILLIANT_VIDEO, deleteMedia, loadMedia, saveMedia } from '../lib/media';
import { triggerBrilliant } from '../components/BrilliantFx';

const THEMES = [
  { id: 'blu', label: 'Blu' },
  { id: 'notte', label: 'Notte' },
  { id: 'grigio', label: 'Grafite' },
  { id: 'ghiaccio', label: 'Ghiaccio' },
  { id: 'verde', label: 'Verde classico' },
  { id: 'legno', label: 'Legno' },
  { id: 'viola', label: 'Viola' },
];

export function SettingsPage() {
  const s = useSettings();
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => settingsStore.set((o) => ({ ...o, [k]: v }));

  const [pack, setPack] = useState(soundPack());
  const [avErr, setAvErr] = useState('');
  const uploadAvatar = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const url = await resizeAvatar(f);
        set('avatar', url);
        void avatarThumb(url); // pronta per la prossima ricerca online
        setAvErr('');
      } catch (e) {
        setAvErr((e as Error).message);
      }
    };
    inp.click();
  };
  const loadSound = (k: SoundKind) => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'audio/*';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      if (f.size > 200 * 1024) return alert('Usa un suono più corto (massimo 200 KB).');
      const url = await new Promise<string>((r) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result)); fr.readAsDataURL(f); });
      try {
        const next = { ...soundPack(), [k]: url };
        setSoundPack(next);
        setPack(next);
        play(k);
      } catch (e) {
        alert((e as Error).message);
      }
    };
    inp.click();
  };
  const resetSound = (k?: SoundKind) => {
    const next = { ...soundPack() };
    if (k) delete next[k];
    else for (const x of Object.keys(next)) delete next[x];
    setSoundPack(next);
    setPack(next);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ settings: settingsStore.value, profile: profileStore.value, games: gamesStore.value }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'molichess-backup.json';
    a.click();
  };
  const importData = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        // il file può essere di un'altra versione o ritoccato a mano: entrano solo i dati che l'app sa leggere
        if (!d || typeof d !== 'object' || !(d.settings || d.profile || Array.isArray(d.games))) throw new Error('non è un backup');
        if (d.settings) settingsStore.set(cleanSettings({ ...settingsStore.value, ...d.settings }));
        if (d.profile) profileStore.set(cleanProfile(d.profile));
        if (Array.isArray(d.games)) gamesStore.set(cleanGames(d.games));
        alert('Backup ripristinato.');
      } catch {
        alert('File non valido.');
      }
    };
    inp.click();
  };

  return (
    <div className="page">
      <div className="page-head"><div><h1>Impostazioni</h1></div></div>
      <div className="grid" style={{ gridTemplateColumns: '1fr minmax(0, 380px)', alignItems: 'start' }}>
        <div className="col" style={{ gap: 18 }}>
          <div className="card">
            <h3>Profilo</h3>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Il tuo nome</label>
              <input value={s.playerName} maxLength={24} onChange={(e) => set('playerName', e.target.value)} onBlur={() => { if (!s.playerName.trim()) set('playerName', 'Tu'); }} />
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Avatar</label>
              <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
                <img src={profileAvatarSrc(s.avatar)} alt="" style={{ width: 72, height: 72, border: '2px solid var(--accent)' }} />
                <div className="avatar-pick">
                  {PROFILE_AVATARS.map((a) => (
                    <button key={a.id} className={'av-opt' + (s.avatar === a.id ? ' on' : '')} title={a.label} onClick={() => set('avatar', a.id)}>
                      <img src={svgSrc(a.svg)} alt={a.label} />
                    </button>
                  ))}
                  <button className={'av-opt up' + (s.avatar.startsWith('data:') ? ' on' : '')} title="Carica un'immagine" onClick={uploadAvatar}>+</button>
                </div>
              </div>
              {avErr && <span className="bad small">{avErr}</span>}
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Paese</label>
              <div className="row">
                <select value={s.country} onChange={(e) => set('country', e.target.value)}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
                <Flag code={s.country} size={22} />
              </div>
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Rating di partenza (se conosci il tuo livello)</label>
              <div className="row">
                {[100, 400, 800, 1200, 1600, 2000].map((r) => (
                  <button key={r} className="btn" onClick={() => profileStore.set((p) => ({ ...p, rating: r, puzzleRating: Math.max(400, r + 200) }))}>{r}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <h3>Scacchiera</h3>
            <div className="grid c4" style={{ marginTop: 10, gap: 8 }}>
              {THEMES.map((t) => (
                <button key={t.id} className={'btn' + (s.boardTheme === t.id ? ' sel' : '')} onClick={() => set('boardTheme', t.id)}>
                  <span className={'theme-' + t.id} style={{ display: 'inline-flex' }}>
                    <span style={{ width: 12, height: 12, background: 'var(--light)' }} />
                    <span style={{ width: 12, height: 12, background: 'var(--dark)' }} />
                  </span>
                  {t.label}
                </button>
              ))}
            </div>
            <Toggle label="Coordinate sulla scacchiera" v={s.showCoords} on={(v) => set('showCoords', v)} />
            <Toggle label="Mostra mosse legali" v={s.showLegal} on={(v) => set('showLegal', v)} />
            <Toggle label="Evidenzia l'ultima mossa" v={s.highlightLast} on={(v) => set('highlightLast', v)} />
            <Toggle label="Promozione automatica a donna" v={s.autoQueen} on={(v) => set('autoQueen', v)} />
            <Toggle label="Notazione italiana (C, A, T, D, R)" v={s.italianNotation} on={(v) => set('italianNotation', v)} />
            <Toggle label="Premosse (muovi durante il turno dell'avversario)" v={s.premoves} on={(v) => set('premoves', v)} />
            <Toggle label="Effetto mossa brillante (esplosione e scritta BRILLIANT)" v={s.brilliantFx} on={(v) => set('brilliantFx', v)} />
            <Toggle label="Video incluso nella mossa brillante" v={s.brilliantVideo} on={(v) => set('brilliantVideo', v)} />
            <BrilliantVideo />
            <Toggle label="Conferma prima di abbandonare" v={s.confirmResign} on={(v) => set('confirmResign', v)} />
            <div className="switch"><span>Velocità animazioni</span>
              <select value={s.animation} onChange={(e) => set('animation', +e.target.value)}>
                <option value={0}>Nessuna</option><option value={90}>Veloce</option><option value={160}>Normale</option><option value={260}>Lenta</option>
              </select>
            </div>
          </div>
          <div className="card">
            <h3>Suoni</h3>
            <Toggle label="Suoni attivi" v={s.sound} on={(v) => set('sound', v)} />
            <div className="switch"><span>Volume</span><input type="range" min={0} max={1} step={0.05} value={s.volume} onChange={(e) => set('volume', +e.target.value)} onMouseUp={() => play('capture')} /></div>
            <div className="muted small" style={{ margin: '10px 0 6px' }}>Pacchetto suoni personalizzato: sostituisci i singoli suoni con file tuoi (brevi, max 200 KB).</div>
            <div className="sound-list">
              {SOUND_KINDS.map((k) => (
                <div key={k.kind} className="sound-row">
                  <span className="grow">{k.label}{pack[k.kind] && <span className="tag accent" style={{ marginLeft: 6 }}>tuo</span>}</span>
                  <button className="btn icon ghost" title="Ascolta" onClick={() => play(k.kind)}>▶</button>
                  <button className="btn ghost" onClick={() => loadSound(k.kind)}>Carica</button>
                  {pack[k.kind] && <button className="btn ghost" onClick={() => resetSound(k.kind)}>Originale</button>}
                </div>
              ))}
            </div>
            {Object.keys(pack).length > 0 && <button className="btn" style={{ marginTop: 8 }} onClick={() => resetSound()}>Ripristina tutti i suoni originali</button>}
          </div>
          <div className="card">
            <h3>Online</h3>
            <div className="field" style={{ marginTop: 10 }}>
              <label>Relay per la ricerca su internet (uno per riga, wss://)</label>
              <textarea rows={5} value={s.relays} onChange={(e) => set('relays', e.target.value)} style={{ fontFamily: 'monospace', fontSize: 12 }} />
              <span className="muted small">Servono solo a far incontrare i giocatori: la partita passa direttamente tra i due PC. Entrambi devono avere almeno un relay in comune.</span>
            </div>
          </div>
          <div className="card">
            <h3>Motore</h3>
            <div className="switch"><span>Profondità della revisione partite<div className="muted small">Più alta = più precisa ma più lenta</div></span>
              <select value={s.reviewDepth} onChange={(e) => set('reviewDepth', +e.target.value)}>
                <option value={10}>10 · rapida</option><option value={12}>12</option><option value={14}>14 · consigliata</option><option value={16}>16</option><option value={18}>18 · profonda</option><option value={20}>20 · molto profonda</option>
              </select>
            </div>
            <div className="muted small" style={{ marginTop: 8 }}>Motore: Stockfish 19 (WebAssembly, rete NNUE lite). Funziona offline.</div>
          </div>
          <div className="card">
            <h3>Dati</h3>
            <div className="row wrap" style={{ marginTop: 10 }}>
              <button className="btn" onClick={exportData}>Esporta backup</button>
              <button className="btn" onClick={importData}>Ripristina backup</button>
              <button className="btn danger" onClick={() => { if (confirm('Azzerare rating, progressi e statistiche? Le partite restano.')) profileStore.set(DEFAULT_PROFILE); }}>Azzera progressi</button>
              <button className="btn danger" onClick={() => { if (confirm('Eliminare tutte le partite salvate?')) gamesStore.set([]); }}>Elimina partite</button>
            </div>
          </div>
        </div>
        <div className="card" style={{ position: 'sticky', top: 0 }}>
          <div className="thumb"><Board fen="r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4" lastMove={['g8', 'f6']} arrows={[{ from: 'h5', to: 'f7', color: '#e5342b' }]} /></div>
          <div className="muted small" style={{ marginTop: 8 }}>Anteprima</div>
          <div className="muted small" style={{ marginTop: 14, lineHeight: 1.6 }}>
            Scorciatoie: <span className="kbd">←</span> <span className="kbd">→</span> mosse · <span className="kbd">F</span> gira · <span className="kbd">Spazio</span> mossa migliore (Analisi) · clic destro + trascina per disegnare frecce (Shift verde, Ctrl blu, Alt giallo).
          </div>
          <div className="muted small" style={{ marginTop: 14 }}>MoliChess 1.3.0 · pezzi “cburnett” di Colin M.L. Burnett · Stockfish (GPLv3).</div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, v, on }: { label: string; v: boolean; on: (v: boolean) => void }) {
  return (
    <label className="switch"><span>{label}</span><input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} /></label>
  );
}

/** Video facoltativo per la mossa brillante: resta solo su questo PC (IndexedDB), non nell'app. */
function BrilliantVideo() {
  const [info, setInfo] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const refresh = () => loadMedia(BRILLIANT_VIDEO).then((b) => setInfo(b ? `${(b.size / 1024 / 1024).toFixed(1)} MB` : null)).catch(() => setInfo(null));
  useEffect(() => { void refresh(); }, []);
  const pick = (f: File | undefined) => {
    setErr('');
    if (!f) return;
    if (!f.type.startsWith('video/')) return setErr('Scegli un file video (mp4, webm).');
    if (f.size > 60 * 1024 * 1024) return setErr('Video troppo grande: massimo 60 MB.');
    void saveMedia(BRILLIANT_VIDEO, f).then(refresh).catch(() => setErr('Non riesco a salvare il video.'));
  };
  return (
    <div className="switch">
      <span>
        Video della mossa brillante
        <div className="muted small">{info ? `Video tuo (${info}): parte con il suo audio al posto di quello incluso.` : 'Nessun video tuo: uso quello incluso nell\'app.'}</div>
        {err && <div className="bad small">{err}</div>}
      </span>
      <div className="row">
        <label className="btn">
          Scegli…
          <input type="file" accept="video/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
        </label>
        {info && <button className="btn ghost" onClick={() => void deleteMedia(BRILLIANT_VIDEO).then(refresh)}>Togli</button>}
        <button className="btn" onClick={() => triggerBrilliant()}>Prova</button>
      </div>
    </div>
  );
}
