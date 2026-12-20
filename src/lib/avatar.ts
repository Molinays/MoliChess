import { PROFILE_AVATARS } from '../components/art/avatars';
import { svgSrc } from '../components/art/svg';

/** Immagine dell'avatar del profilo: id della galleria o immagine caricata (data URL). */
export function profileAvatarSrc(avatar: string | undefined): string {
  if (avatar && avatar.startsWith('data:image/')) return avatar;
  const a = PROFILE_AVATARS.find((x) => x.id === avatar) ?? PROFILE_AVATARS.find((x) => x.id === 'default') ?? PROFILE_AVATARS[0];
  return svgSrc(a.svg);
}

export const GIF_MAX_BYTES = 600 * 1024;
const isGifUrl = (v: string) => v.startsWith('data:image/gif');
export { isGifUrl };

/**
 * Ridimensiona un file immagine a 128x128 (ritaglio centrale) e lo restituisce come data URL.
 * Le GIF restano com'erano, altrimenti perderebbero l'animazione (si mostrano ritagliate dal CSS).
 */
export function resizeAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Il file non è un\'immagine.'));
    if (file.type === 'image/gif') {
      if (file.size > GIF_MAX_BYTES) return reject(new Error(`GIF troppo pesante: massimo ${GIF_MAX_BYTES / 1024} KB (questa ne ha ${Math.round(file.size / 1024)}).`));
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = () => reject(new Error('GIF non leggibile.'));
      fr.readAsDataURL(file);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const s = Math.min(img.width, img.height);
      c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Immagine non leggibile.'));
    };
    img.src = url;
  });
}

const thumbCache = new Map<string, string | undefined>();

/**
 * Miniatura minuscola (56x56, primo fotogramma) dell'avatar caricato: viaggia dentro l'annuncio di
 * ricerca, così l'avversario vede la tua foto subito, prima che arrivi quella intera.
 */
export function avatarThumb(avatar: string): Promise<string | undefined> {
  if (!avatar.startsWith('data:image/')) return Promise.resolve(undefined);
  if (thumbCache.has(avatar)) return Promise.resolve(thumbCache.get(avatar));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 56;
      const g = c.getContext('2d')!;
      g.fillStyle = '#1a1d24';
      g.fillRect(0, 0, 56, 56);
      const s = Math.min(img.width, img.height) || 1;
      g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 56, 56);
      let out: string | undefined;
      for (const q of [0.7, 0.55, 0.4, 0.28]) {
        const u = c.toDataURL('image/jpeg', q);
        if (u.length <= 3000) { out = u; break; }
      }
      thumbCache.set(avatar, out);
      resolve(out);
    };
    img.onerror = () => resolve(undefined);
    img.src = avatar;
  });
}

/** Valida un avatar ricevuto da un avversario online (solo immagini piccole). */
export function safeRemoteAvatar(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  if (PROFILE_AVATARS.some((a) => a.id === v)) return v;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 40000) return v;
  if (/^data:image\/gif;base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < Math.ceil((GIF_MAX_BYTES * 4) / 3) + 100) return v;
  return undefined;
}
