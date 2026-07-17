/**
 * Micro-animacoes de conteudo usando anime.js v4.
 * Quando um card entra em DESTAQUE, seu conteudo aparece em stagger — o que da'
 * o acabamento "alto nivel empresarial" pedido.
 *
 * Regra de robustez: o conteudo e' VISIVEL por padrao (CSS). A animacao apenas
 * "realca" a entrada e SEMPRE limpa os estilos inline no fim. Se a aba estiver
 * oculta (anime.js pausa o rAF), a animacao nem comeca — assim o texto nunca
 * fica preso em opacity:0.
 */
import { animate, stagger } from 'animejs';

const CONTENT_SELECTOR = [
  '.bio-card__eyebrow',
  '.bio-card__title',
  '.bio-card__subtitle',
  '.bio-card__body',
  '.bio-btn',
  '.bio-card__media',
  '.bio-card__avatar',
  '.bio-card__logo',
].join(',');

function clearOne(el: HTMLElement): void {
  el.style.opacity = '';
  el.style.transform = '';
  el.style.filter = '';
  el.style.willChange = '';
}

/** Remove qualquer estilo inline deixado por um reveal (rede de seguranca). */
export function clearRevealStyles(card: HTMLElement): void {
  card.querySelectorAll<HTMLElement>(CONTENT_SELECTOR).forEach(clearOne);
}

/** Anima a entrada do conteudo de um card que acabou de virar destaque. */
export function revealFeatured(card: HTMLElement): void {
  // nao anima com a aba oculta: evitaria pausar no meio e prender opacity:0
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
    clearRevealStyles(card);
    return;
  }
  const targets = card.querySelectorAll<HTMLElement>(CONTENT_SELECTOR);
  if (!targets.length) return;

  animate(targets, {
    opacity: [0, 1],
    translateY: [18, 0],
    filter: ['blur(6px)', 'blur(0px)'],
    duration: 700,
    delay: stagger(55, { start: 40 }),
    ease: 'out(3)',
    onComplete: () => targets.forEach(clearOne),
  });
}
