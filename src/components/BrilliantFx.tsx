// Effetto della mossa brillante: esplosione di particelle nel colore delle brillanti, onde d'urto,
// lampo, scacchiera che trema e la scritta BRILLIANT. Se l'utente ha scelto un video (Impostazioni)
// parte anche quello: entra di colpo al centro, trema, poi si sposta nell'angolo e finisce lì.
// Tutto con canvas e animazioni CSS su trasformazioni: gira anche con le animazioni di Windows spente.

import { useEffect, useRef, useState } from 'react';
import { BRILLIANT_VIDEO, loadMedia } from '../lib/media';
import { brilliantSfx } from '../lib/sound';
import { settingsStore } from '../lib/storage';

const EVENT = 'molichess:brilliant';
const DEFAULT_VIDEO = import.meta.env.BASE_URL + 'brilliant.mp4';
const COLORS = ['#1bc3b0', '#26e0c8', '#7ff5e3', '#ffffff', '#14a594', '#a8fff2', '#5ef0d8'];

/** Fa partire l'effetto. sq: casa d'arrivo della mossa, per far partire l'esplosione da lì. */
export function triggerBrilliant(sq?: string, orientation: 'white' | 'black' = 'white') {
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  const board = document.querySelector('.board');
  if (board && sq) {
    const r = board.getBoundingClientRect();
    const f = sq.charCodeAt(0) - 97;
    const k = +sq[1] - 1;
    const col = orientation === 'white' ? f : 7 - f;
    const row = orientation === 'white' ? 7 - k : k;
    x = r.left + ((col + 0.5) * r.width) / 8;
    y = r.top + ((row + 0.5) * r.height) / 8;
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { x, y } }));
}

type Kind = 'spark' | 'orb' | 'star' | 'confetti';
interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; max: number;
  size: number; color: number; kind: Kind; rot: number; vr: number; drag: number; grav: number;
}
interface Speed { a: number; r: number; v: number; len: number; w: number; }

/** Sprite luminosi pre-disegnati (uno per colore): disegnarli costa poco anche su PC lenti. */
function glowSprites(): HTMLCanvasElement[] {
  return COLORS.map((c) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.18, c);
    gr.addColorStop(0.45, c + '55');
    gr.addColorStop(1, c + '00');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return cv;
  });
}

function burst(ps: Particle[], x: number, y: number, n: number, power: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.25 + Math.random() * 0.75) * power;
    const r = Math.random();
    const kind: Kind = r < 0.45 ? 'spark' : r < 0.7 ? 'orb' : r < 0.85 ? 'star' : 'confetti';
    ps.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * 0.12,
      life: 0, max: kind === 'star' ? 80 + Math.random() * 70 : 45 + Math.random() * 55,
      size: kind === 'orb' ? 10 + Math.random() * 22 : kind === 'star' ? 6 + Math.random() * 10 : kind === 'confetti' ? 6 + Math.random() * 7 : 1.5 + Math.random() * 2.5,
      color: (Math.random() * COLORS.length) | 0, kind, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      drag: kind === 'star' ? 0.94 : kind === 'orb' ? 0.93 : 0.965, grav: kind === 'confetti' ? 0.2 : kind === 'spark' ? 0.14 : 0.02,
    });
  }
}

function drawStar(g: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    g.lineTo(0, -r);
    g.lineTo(r * 0.16, -r * 0.16);
    g.rotate(Math.PI / 2);
  }
  g.closePath();
  g.fill();
  g.restore();
}

export function BrilliantFx() {
  const [run, setRun] = useState<{ id: number; x: number; y: number } | null>(null);
  const [video, setVideo] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ x: number; y: number }>).detail;
      setRun({ id: Date.now(), x: d.x, y: d.y });
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  // avvio: video scelto dall'utente oppure il suono sintetizzato; tremolio della scacchiera
  useEffect(() => {
    if (!run) return;
    let cancelled = false;
    const kick = (sel: string, cls: string) => {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (!el) return;
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
      setTimeout(() => el.classList.remove(cls), 1200);
    };
    kick('.board-col', 'bfx-shake');
    kick('.main', 'bfx-punch');
    loadMedia(BRILLIANT_VIDEO)
      .catch(() => undefined)
      .then((blob) => {
        if (cancelled) return;
        if (blob) {
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          urlRef.current = URL.createObjectURL(blob);
          setVideo(urlRef.current);
        } else if (settingsStore.value.brilliantVideo) {
          setVideo(DEFAULT_VIDEO); // il video incluso nell'app
        } else {
          setVideo(null);
          brilliantSfx();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [run]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !video) return;
    const s = settingsStore.value;
    v.volume = s.volume;
    v.muted = !s.sound;
    v.currentTime = 0;
    void v.play().catch(() => {
      v.muted = true;
      void v.play().catch(() => {});
    });
  }, [video, run]);

  // particelle e linee di velocità su canvas
  useEffect(() => {
    if (!run) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    const g = cv.getContext('2d')!;
    g.scale(dpr, dpr);
    const sprites = glowSprites();
    const ps: Particle[] = [];
    const cx = W / 2, cy = H * 0.42;
    const speed: Speed[] = Array.from({ length: 90 }, () => ({
      a: Math.random() * Math.PI * 2, r: 60 + Math.random() * 200, v: 38 + Math.random() * 40, len: 80 + Math.random() * 260, w: 1 + Math.random() * 3.5,
    }));
    const extra = [
      [0.55, W * 0.2, H * 0.28], [0.7, W * 0.8, H * 0.3], [0.85, W * 0.5, H * 0.14], [1.0, W * 0.28, H * 0.74], [1.15, W * 0.74, H * 0.72], [1.6, W * 0.12, H * 0.5], [1.75, W * 0.9, H * 0.55],
    ] as const;
    let raf = 0;
    const t0 = performance.now();
    let last = t0;
    let fired = 0;
    let mainDone = false;
    let ambient = 0;
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      // passo fisso a 60 Hz: stessa velocità a 30, 60 o 144 fotogrammi al secondo
      const k = Math.min(3, (now - last) / 16.67);
      last = now;
      if (!mainDone && t >= 0.38) {
        mainDone = true;
        burst(ps, run.x, run.y, 220, 22);
        burst(ps, cx, cy, 140, 17);
      }
      while (fired < extra.length && t >= extra[fired][0]) {
        burst(ps, extra[fired][1], extra[fired][2], 70, 12);
        fired++;
      }
      // stelline che continuano a comparire intorno alla scritta
      if (t > 0.9 && t < 2.7) {
        ambient += k;
        while (ambient > 2) {
          ambient -= 2;
          ps.push({ x: cx + (Math.random() - 0.5) * W * 0.6, y: cy + (Math.random() - 0.5) * H * 0.3, vx: 0, vy: -0.3, life: 0, max: 40 + Math.random() * 30, size: 5 + Math.random() * 9, color: (Math.random() * COLORS.length) | 0, kind: 'star', rot: 0, vr: 0.05, drag: 1, grav: 0 });
        }
      }
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      // linee di velocità radiali (come un "impact" di motion graphics)
      if (t >= 0.38 && t < 0.95) {
        const fade = 1 - (t - 0.38) / 0.57;
        for (const l of speed) {
          l.r += l.v * k;
          const x1 = cx + Math.cos(l.a) * l.r, y1 = cy + Math.sin(l.a) * l.r;
          const x2 = cx + Math.cos(l.a) * (l.r + l.len), y2 = cy + Math.sin(l.a) * (l.r + l.len);
          const gr = g.createLinearGradient(x1, y1, x2, y2);
          gr.addColorStop(0, 'rgba(255,255,255,0)');
          gr.addColorStop(1, `rgba(190,255,245,${0.9 * fade})`);
          g.strokeStyle = gr;
          g.lineWidth = l.w;
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.stroke();
        }
      }
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        const px = p.x, py = p.y;
        const d = Math.pow(p.drag, k);
        p.vx *= d;
        p.vy = p.vy * d + p.grav * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.rot += p.vr * k;
        p.life += k;
        const a = Math.max(0, 1 - p.life / p.max);
        if (a <= 0) {
          ps.splice(i, 1);
          continue;
        }
        g.globalAlpha = a;
        const col = COLORS[p.color];
        if (p.kind === 'spark') {
          g.strokeStyle = col;
          g.lineWidth = p.size;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(px - p.vx * 1.8 * k, py - p.vy * 1.8 * k);
          g.lineTo(p.x, p.y);
          g.stroke();
        } else if (p.kind === 'orb') {
          const s = p.size * (0.6 + a * 0.6);
          g.drawImage(sprites[p.color], p.x - s, p.y - s, s * 2, s * 2);
        } else if (p.kind === 'star') {
          // brillio: la stellina pulsa mentre svanisce
          const tw = 0.55 + 0.45 * Math.sin(p.life * 0.35 + p.rot * 3);
          g.fillStyle = '#ffffff';
          drawStar(g, p.x, p.y, p.size * tw, p.rot);
          g.drawImage(sprites[p.color], p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        } else {
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.rot);
          g.scale(1, Math.cos(p.rot * 2));
          g.fillStyle = col;
          g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          g.restore();
        }
      }
      g.globalAlpha = 1;
      if (t < 3.6 || ps.length) raf = requestAnimationFrame(tick);
      else g.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  // fine dell'effetto senza video
  useEffect(() => {
    if (!run || video) return;
    const t = setTimeout(() => setRun((r) => (r && r.id === run.id ? null : r)), 3800);
    return () => clearTimeout(t);
  }, [run, video]);

  const close = () => {
    setRun(null);
    setVideo(null);
    videoRef.current?.pause();
  };

  if (!run) return null;
  const word = 'BRILLIANT';
  const letters = (cls: string) => (
    <span className={cls} aria-hidden={cls !== 'bfx-main'}>
      {word.split('').map((ch, i) => (
        <span key={i} className="ch" style={{ animationDelay: `${0.42 + i * 0.03}s` }}>{ch}</span>
      ))}
    </span>
  );
  return (
    <div className="bfx" key={run.id} style={{ ['--x' as string]: `${run.x}px`, ['--y' as string]: `${run.y}px` }}>
      <div className="bfx-dim" />
      <div className="bfx-rays" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={'bfx-ring' + (i % 2 ? ' thin' : '')} style={{ left: run.x, top: run.y, animationDelay: `${0.38 + i * 0.09}s` }} />
      ))}
      <div className="bfx-flash" />
      {video && (
        <div className="bfx-video-dock" onClick={close} title="Clic per chiudere">
          <div className="bfx-video-pop">
            <video ref={videoRef} src={video} playsInline onEnded={close} onError={() => { setVideo(null); brilliantSfx(); }} />
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="bfx-canvas" />
      <div className="bfx-title">
        <div className="bfx-title-in">
          <span className="bfx-icon">!!</span>
          <span className="bfx-word">
            {letters('bfx-layer c')}
            {letters('bfx-layer r')}
            {letters('bfx-main')}
            <span className="bfx-shine" aria-hidden>{word}</span>
          </span>
        </div>
      </div>
      <div className="bfx-sub">Mossa brillante</div>
      <div className="bfx-impact" />
    </div>
  );
}
