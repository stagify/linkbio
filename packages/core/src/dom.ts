/** Mini-helper de DOM, sem framework. */

type Attrs = Record<string, string | number | boolean | undefined | null>;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  children: (Node | string | null | undefined)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = String(v);
    else if (k === 'html') node.innerHTML = String(v);
    else if (k === 'text') node.textContent = String(v);
    else if (k.startsWith('data-') || k === 'role' || k === 'aria-label')
      node.setAttribute(k, String(v));
    else if (k in node) (node as any)[k] = v;
    else node.setAttribute(k, String(v));
  }
  for (const c of children) {
    if (c === null || c === undefined) continue;
    node.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

/** Aplica um estilo de fundo (cor/gradiente/imagem + overlay + blur) a um elemento. */
export function applyBackground(
  layer: HTMLElement,
  bg?: {
    color?: string;
    gradient?: string;
    image?: string;
    overlay?: number;
    blur?: number;
  },
): void {
  if (!bg) return;
  if (bg.color) layer.style.backgroundColor = bg.color;
  const layers: string[] = [];
  if (bg.overlay && bg.image) {
    const a = Math.max(0, Math.min(1, bg.overlay));
    layers.push(`linear-gradient(rgba(0,0,0,${a}),rgba(0,0,0,${a}))`);
  }
  if (bg.gradient) layers.push(bg.gradient);
  if (bg.image) layers.push(`url("${bg.image}")`);
  if (layers.length) layer.style.backgroundImage = layers.join(', ');
  if (bg.image) {
    layer.style.backgroundSize = 'cover';
    layer.style.backgroundPosition = 'center';
  }
  if (bg.blur) layer.style.filter = `blur(${bg.blur}px)`;
}
