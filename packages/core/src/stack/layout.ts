/**
 * Matematica de layout do stack — modelo de BANDAS full-bleed.
 *
 * Cada banda ocupa 100% da largura. A tela e' dividida em N bandas inteiras
 * (visibleCards) + uma faixa fina (peek) embaixo, onde a proxima banda espia
 * para indicar que da' pra rolar.
 *
 * delta = indiceDaBanda - posicaoAtual (posicao e' continua).
 *   delta 0..N-1  -> bandas visiveis inteiras (topo -> base)
 *   delta = N     -> espia so' `peek`px embaixo (a faixa fina com a seta)
 *   delta < 0     -> saindo pelo topo (some empurrada)
 *
 * A posicao e' um float; rolar move todas as bandas juntas — uma empurra a
 * outra. Como as alturas sao iguais e so' transladamos, o efeito e' continuo.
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

export type CardRole = 'active' | 'peek' | 'exiting' | 'hidden';

export interface ResolvedOptions extends Required<StackOptions> {}

export const DEFAULT_OPTIONS: ResolvedOptions = {
  visibleCards: 3,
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

/** Altura de uma banda inteira. */
export function bandHeight(stage: Stage, o: ResolvedOptions): number {
  return (stage.h - o.peek) / o.visibleCards;
}

/** Papel da banda a partir do delta arredondado (para z-index/estilo). */
export function roleForDelta(delta: number, o: ResolvedOptions): CardRole {
  const n = Math.round(delta);
  if (n < 0) return 'exiting';
  if (n < o.visibleCards) return 'active';
  if (n === o.visibleCards) return 'peek';
  return 'hidden';
}

/** Retangulo alvo (continuo) de uma banda para um dado delta. */
export function layoutFor(delta: number, stage: Stage, o: ResolvedOptions): Rect {
  const h = bandHeight(stage, o);
  const y = delta * h;

  // saindo pelo topo: some e encolhe de leve (sensacao de "empurrada pra tras")
  let opacity = 1;
  let scale = 1;
  if (delta < 0) {
    opacity = clamp(1 + delta * 0.9, 0, 1); // delta -1 -> ~0.1
    scale = 1 + delta * 0.05; // encolhe sutilmente
  }

  // bandas mais ao topo ficam por cima (exiting cobre ao sair)
  const z = Math.round(100 - delta * 2);

  return { x: 0, y, w: stage.w, h, opacity, z, scale };
}
