/**
 * Renderiza uma banda a partir dos dados. Dispatch por variante.
 * Toda banda e' full-bleed: uma camada de fundo (cor/gradiente/imagem) + uma
 * camada de conteudo sobreposta e alinhada (centro / esquerda / base).
 */
import type { CardData, CardAction, CardAlign } from '../types';
import { el, applyBackground } from '../dom';

const DEFAULT_ALIGN: Record<CardData['variant'], CardAlign> = {
  editorial: 'center',
  post: 'left',
  cover: 'bottom',
  link: 'left',
  profile: 'center',
};

function eyebrowPill(text?: string): HTMLElement | null {
  if (!text) return null;
  return el('span', { class: 'bio-card__eyebrow', text });
}

function titleBlock(card: CardData): HTMLElement {
  return el('div', { class: 'bio-card__text' }, [
    card.title ? el('h2', { class: 'bio-card__title', html: card.title }) : null,
    card.subtitle ? el('p', { class: 'bio-card__subtitle', text: card.subtitle }) : null,
    card.body ? el('p', { class: 'bio-card__body', text: card.body }) : null,
  ]);
}

function actionButton(action: CardAction): HTMLElement {
  const target = action.target ?? (action.href.startsWith('http') ? '_blank' : '_self');
  return el(
    'a',
    {
      class: `bio-btn bio-btn--${action.style ?? 'outline'}`,
      href: action.href,
      target,
      rel: target === '_blank' ? 'noopener noreferrer' : undefined,
      'data-cta': true,
    },
    [action.icon ? el('span', { class: 'bio-btn__icon', html: action.icon }) : null, action.label],
  );
}

function renderEditorial(card: CardData): HTMLElement {
  return el('div', { class: 'bio-card__content' }, [
    el('div', { class: 'bio-card__inner' }, [
      eyebrowPill(card.eyebrow),
      titleBlock(card),
      card.action ? actionButton(card.action) : null,
    ]),
  ]);
}

function renderPost(card: CardData): HTMLElement {
  return el('div', { class: 'bio-card__content' }, [
    el('div', { class: 'bio-card__inner' }, [
      el('div', { class: 'bio-card__head' }, [
        card.logo ? el('img', { class: 'bio-card__avatar', src: card.logo, alt: '' }) : null,
        eyebrowPill(card.eyebrow),
      ]),
      titleBlock(card),
      card.action ? actionButton(card.action) : null,
    ]),
  ]);
}

function renderCover(card: CardData): HTMLElement {
  return el('div', { class: 'bio-card__content' }, [
    el('div', { class: 'bio-card__inner' }, [
      eyebrowPill(card.eyebrow),
      titleBlock(card),
      card.action ? actionButton(card.action) : null,
    ]),
  ]);
}

function renderLink(card: CardData): HTMLElement {
  return el('div', { class: 'bio-card__content bio-card__content--link' }, [
    el('div', { class: 'bio-card__inner' }, [
      card.logo || card.action?.icon
        ? el('div', { class: 'bio-card__icon' }, [
            card.logo
              ? el('img', { src: card.logo, alt: '' })
              : el('span', { html: card.action?.icon ?? '' }),
          ])
        : null,
      el('div', { class: 'bio-card__linktext' }, [
        card.title ? el('h2', { class: 'bio-card__title', text: card.title }) : null,
        card.subtitle ? el('p', { class: 'bio-card__subtitle', text: card.subtitle }) : null,
      ]),
      el('span', { class: 'bio-card__chevron', html: '&rarr;' }),
    ]),
  ]);
}

function renderProfile(card: CardData): HTMLElement {
  return el('div', { class: 'bio-card__content' }, [
    el('div', { class: 'bio-card__inner' }, [
      card.logo || card.image
        ? el('img', { class: 'bio-card__avatar bio-card__avatar--lg', src: card.logo ?? card.image!, alt: '' })
        : null,
      titleBlock(card),
      card.actions && card.actions.length
        ? el(
            'div',
            { class: 'bio-card__links' },
            card.actions.map((a) => actionButton(a)),
          )
        : card.action
          ? actionButton(card.action)
          : null,
    ]),
  ]);
}

const RENDERERS: Record<CardData['variant'], (c: CardData) => HTMLElement> = {
  editorial: renderEditorial,
  post: renderPost,
  cover: renderCover,
  link: renderLink,
  profile: renderProfile,
};

export function renderCard(card: CardData, index: number): HTMLElement {
  const align = card.align ?? DEFAULT_ALIGN[card.variant];
  const article = el('article', {
    class: `bio-card bio-card--${card.variant}${card.className ? ' ' + card.className : ''}`,
    'data-id': card.id,
    'data-index': index,
    'data-variant': card.variant,
    'data-align': align,
  });

  if (card.accent) article.style.setProperty('--card-accent', card.accent);
  if (card.textColor) article.style.setProperty('--card-fg', card.textColor);

  const bg = el('div', { class: 'bio-card__bg' });
  applyBackground(bg, card.background);
  article.append(bg);
  if (card.background?.image) article.append(el('div', { class: 'bio-card__scrim' }));

  article.append((RENDERERS[card.variant] ?? renderEditorial)(card));
  return article;
}
