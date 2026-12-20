// Bandiere semplificate disegnate a strisce (niente emoji: su Windows non vengono mostrate).
type Def = { dir: 'v' | 'h'; colors: string[] };
const FLAGS: Record<string, Def> = {
  IT: { dir: 'v', colors: ['#009246', '#ffffff', '#ce2b37'] },
  FR: { dir: 'v', colors: ['#0055a4', '#ffffff', '#ef4135'] },
  DE: { dir: 'h', colors: ['#000000', '#dd0000', '#ffce00'] },
  ES: { dir: 'h', colors: ['#aa151b', '#f1bf00', '#f1bf00', '#aa151b'] },
  BE: { dir: 'v', colors: ['#000000', '#fae042', '#ed2939'] },
  IE: { dir: 'v', colors: ['#169b62', '#ffffff', '#ff883e'] },
  NL: { dir: 'h', colors: ['#ae1c28', '#ffffff', '#21468b'] },
  AT: { dir: 'h', colors: ['#ed2939', '#ffffff', '#ed2939'] },
  RU: { dir: 'h', colors: ['#ffffff', '#0039a6', '#d52b1e'] },
  UA: { dir: 'h', colors: ['#0057b7', '#ffd700'] },
  PL: { dir: 'h', colors: ['#ffffff', '#dc143c'] },
  RO: { dir: 'v', colors: ['#002b7f', '#fcd116', '#ce1126'] },
  HU: { dir: 'h', colors: ['#ce2939', '#ffffff', '#477050'] },
  BG: { dir: 'h', colors: ['#ffffff', '#00966e', '#d62612'] },
  LT: { dir: 'h', colors: ['#fdb913', '#006a44', '#c1272d'] },
  EE: { dir: 'h', colors: ['#0072ce', '#000000', '#ffffff'] },
  CO: { dir: 'h', colors: ['#fcd116', '#fcd116', '#003893', '#ce1126'] },
  AR: { dir: 'h', colors: ['#74acdf', '#ffffff', '#74acdf'] },
  IN: { dir: 'h', colors: ['#ff9933', '#ffffff', '#138808'] },
  NG: { dir: 'v', colors: ['#008751', '#ffffff', '#008751'] },
  PE: { dir: 'v', colors: ['#d91023', '#ffffff', '#d91023'] },
  MX: { dir: 'v', colors: ['#006847', '#ffffff', '#ce1126'] },
  CH: { dir: 'h', colors: ['#d52b1e'] },
  JP: { dir: 'h', colors: ['#ffffff'] },
};

export const COUNTRIES: { code: string; name: string }[] = [
  { code: '', name: 'Nessuna' },
  { code: 'IT', name: 'Italia' }, { code: 'CH', name: 'Svizzera' }, { code: 'FR', name: 'Francia' }, { code: 'DE', name: 'Germania' },
  { code: 'ES', name: 'Spagna' }, { code: 'AT', name: 'Austria' }, { code: 'BE', name: 'Belgio' }, { code: 'NL', name: 'Paesi Bassi' },
  { code: 'IE', name: 'Irlanda' }, { code: 'PL', name: 'Polonia' }, { code: 'RO', name: 'Romania' }, { code: 'HU', name: 'Ungheria' },
  { code: 'BG', name: 'Bulgaria' }, { code: 'UA', name: 'Ucraina' }, { code: 'RU', name: 'Russia' }, { code: 'LT', name: 'Lituania' },
  { code: 'EE', name: 'Estonia' }, { code: 'MX', name: 'Messico' }, { code: 'CO', name: 'Colombia' }, { code: 'PE', name: 'Perù' },
  { code: 'AR', name: 'Argentina' }, { code: 'IN', name: 'India' }, { code: 'NG', name: 'Nigeria' }, { code: 'JP', name: 'Giappone' },
];

export function Flag({ code, size = 16 }: { code?: string; size?: number }) {
  if (!code) return null;
  const def = FLAGS[code];
  const w = size, h = Math.round(size * 0.7);
  if (!def) return <span className="flag-code">{code}</span>;
  const n = def.colors.length;
  return (
    <svg className="flag" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label={code}>
      {def.colors.map((c, i) =>
        def.dir === 'v' ? <rect key={i} x={(i * w) / n} y={0} width={w / n + 0.5} height={h} fill={c} /> : <rect key={i} x={0} y={(i * h) / n} width={w} height={h / n + 0.5} fill={c} />,
      )}
      {code === 'CH' && <path d={`M${w / 2 - 1.2} ${h * 0.2}h2.4v${h * 0.6}h-2.4z M${w / 2 - h * 0.3} ${h / 2 - 1.2}h${h * 0.6}v2.4h-${h * 0.6}z`} fill="#fff" />}
      {code === 'JP' && <circle cx={w / 2} cy={h / 2} r={h * 0.3} fill="#bc002d" />}
      <rect x={0.5} y={0.5} width={w - 1} height={h - 1} fill="none" stroke="rgba(0,0,0,.35)" />
    </svg>
  );
}
