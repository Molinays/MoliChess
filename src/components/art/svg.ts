/** Converte markup SVG in un URL CSS/IMG utilizzabile. */
const cache = new Map<string, string>();
export function svgSrc(svg: string): string {
  let v = cache.get(svg);
  if (!v) {
    v = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    cache.set(svg, v);
  }
  return v;
}
/** Versione per proprietà CSS: url("..."). */
export function svgUrl(svg: string): string {
  return `url("${svgSrc(svg)}")`;
}
