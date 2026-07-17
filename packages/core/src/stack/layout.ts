/**
 * Matematica de layout do stack — full-bleed, sem margens nem gaps.
 *
 * Layout da tela inicial (como pedido):
 *   ┌───────────────┐
 *   │               │
 *   │   CARD 1      │  <- GRANDE / vertical (retrato) no topo
 *   │   (featured)  │
 *   ├───────────────┤
 *   │   CARD 2      │  <- horizontal (paisagem), full width
 *   ├───────────────┤
 *   │   CARD 3      │  <- horizontal (paisagem), full width
 *   ├───────────────┤
 *   │      ⌄        │  <- faixa fina (peek) com a seta
 *   └───────────────┘
 *
 * delta = indiceDoCard - posicaoAtual (posicao e' continua).
 *   delta 0            -> featured (grande, topo)
 *   delta 1..deckCount -> deck (faixas horizontais embaixo)
 *   delta deckCount+1  -> peek (faixa fina que espia com a seta)
 *   delta -1           -> saindo por cima (encolhe pra horizontal e some)
 *
 * Rolar/clicar move a posicao; as bandas interpolam entre as ancoras inteiras,
 * entao uma empurra a outra e o de baixo cresce pro tamanho grande — continuo.
 */

import type { StackOptions } from '../types';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  z: number;
  scale: number;
}

export interface Stage {
  w: number;
  h: number;
}

export type CardRole = 'featured' | 'deck' | 'peek' | 'exiting' | 'hidden';

export interface ResolvedOptions extends Required<StackOptions> {}

export const DEFAULT_OPTIONS: ResolvedOptions = {
  featuredRatio: 0.56,
  deckCount: 2,
  peek: 46,
  scrollSensitivity: 1,
  stiffness: 190,
  damping: 26,
  dividers: true,
};

export function resolveOptions(opts: StackOptions = {}): ResolvedOptions {
  return { ...DEFAULT_OPTIONS, ...opts };
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

interface Geometry {
  W: number;
  featuredH: number;
  deckH: number;
  Hp: number; // altura util (sem a faixa fina)
  peek: number;
}

function geometry(stage: Stage, o: ResolvedOptions): Geometry {
  const Hp = stage.h - o.peek;
  const featuredH = Hp * o.featuredRatio;
  const deckH = (Hp - featuredH) / o.deckCount;
  return { W: stage.w, featuredH, deckH, Hp, peek: o.peek };
}

/** Altura de uma faixa do deck (usada pro calculo de arrasto). */
export function deckHeight(stage: Stage, o: ResolvedOptions): number {
  return geometry(stage, o).deckH;
}

/** Papel do card a partir do delta arredondado (para z-index/estilo). */
export function roleForDelta(delta: number, o: ResolvedOptions): CardRole {
  const n = Math.round(delta);
  if (n === 0) return 'featured';
  if (n >= 1 && n <= o.deckCount) return 'deck';
  if (n === o.deckCount + 1) return 'peek';
  if (n < 0) return 'exiting';
  return 'hidden';
}

/** Retangulo-ancora para um delta INTEIRO. */
function anchor(n: number, g: Geometry, o: ResolvedOptions): Rect {
  const base = { x: 0, w: g.W, opacity: 1, scale: 1 };

  // FEATURED (grande, topo)
  if (n === 0) {
    return { ...base, y: 0, h: g.featuredH, z: 100 };
  }
  // DECK (faixas horizontais)
  if (n >= 1 && n <= o.deckCount) {
    return { ...base, y: g.featuredH + (n - 1) * g.deckH, h: g.deckH, z: 90 - n };
  }
  // PEEK (faixa fina espiando embaixo)
  if (n === o.deckCount + 1) {
    return { ...base, y: g.Hp, h: g.deckH, z: 80 };
  }
  // abaixo do peek: escondido embaixo
  if (n > o.deckCount + 1) {
    const k = n - (o.deckCount + 1);
    return { ...base, y: g.Hp + k * g.peek, h: g.deckH, opacity: 0, z: 70 };
  }
  // EXITING (saiu por cima: encolheu pra horizontal e sumiu)
  if (n === -1) {
    return { x: 0, w: g.W, y: -g.featuredH * 0.5, h: g.deckH, opacity: 0, z: 40, scale: 0.97 };
  }
  return { x: 0, w: g.W, y: -g.featuredH, h: g.deckH, opacity: 0, z: 30, scale: 0.94 };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRect(a: Rect, b: Rect, t: number): Rect {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    w: lerp(a.w, b.w, t),
    h: lerp(a.h, b.h, t),
    opacity: lerp(a.opacity, b.opacity, t),
    z: Math.round(lerp(a.z, b.z, t)),
    scale: lerp(a.scale, b.scale, t),
  };
}

/** Retangulo alvo para um delta continuo, interpolando entre as ancoras. */
export function layoutFor(delta: number, stage: Stage, o: ResolvedOptions): Rect {
  const g = geometry(stage, o);
  const lo = Math.floor(delta);
  const hi = Math.ceil(delta);
  if (lo === hi) return anchor(lo, g, o);
  return lerpRect(anchor(lo, g, o), anchor(hi, g, o), delta - lo);
}
