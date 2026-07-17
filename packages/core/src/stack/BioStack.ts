/**
 * BioStack — o engine. Monta as bandas full-bleed, roda o loop de animacao
 * (mola + layout), trata scroll/toque/teclado/clique.
 *
 * Comportamento:
 *  - Tela inicial: N bandas inteiras + 1 faixa fina espiando com uma seta.
 *  - Rolar/arrastar: empurra uma banda na outra (fisica de mola, continuo).
 *  - Clicar numa banda: abre o link dela. (Sem dots, sem controles.)
 */
import type { BioConfig, CardData, BioStackInstance } from '../types';
import { renderCard } from '../cards/renderCard';
import { revealFeatured, clearRevealStyles } from '../anim/reveal';
import { Spring } from './spring';
import {
  layoutFor,
  roleForDelta,
  resolveOptions,
  deckHeight,
  type ResolvedOptions,
  type Stage,
} from './layout';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function createBioStack(root: HTMLElement, config: BioConfig): BioStackInstance {
  return new BioStack(root, config);
}

class BioStack implements BioStackInstance {
  private root: HTMLElement;
  private stage!: HTMLElement;
  private cards: CardData[];
  private cardEls: HTMLElement[] = [];
  private opts: ResolvedOptions;
  /** Posicao maxima de scroll (ultima banda encosta na base). */
  private maxPos: number;

  private spring: Spring;
  private pos = 0;
  private stageSize: Stage = { w: 0, h: 0 };

  private rafId = 0;
  private running = false;
  private lastT = 0;
  private lastRevealed = -1;

  // gesto
  private pointerActive = false;
  private pointerId = -1;
  private startX = 0;
  private startY = 0;
  private lastMoveY = 0;
  private lastMoveT = 0;
  private velocity = 0;
  private didDrag = false;
  private wheelIdle?: ReturnType<typeof setTimeout>;

  private hintEl!: HTMLElement;
  private ro?: ResizeObserver;
  private reduceMotion: boolean;

  constructor(root: HTMLElement, config: BioConfig) {
    this.root = root;
    this.cards = config.cards;
    this.opts = resolveOptions(config.options);
    // A faixa fina (peek) + a seta so' existem se houver uma 4a+ section.
    // Com exatamente (deckCount+1) cards, os 3 preenchem a tela inteira.
    if (this.cards.length <= this.opts.deckCount + 1) this.opts.peek = 0;
    this.maxPos = Math.max(0, this.cards.length - 1 - this.opts.deckCount);
    this.spring = new Spring(0, this.opts.stiffness, this.opts.damping);
    this.reduceMotion =
      typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.applyTheme(config);
    this.buildDom();
    this.bindEvents();
    this.measure();
    this.render();
    requestAnimationFrame(() => this.maybeReveal(true));
  }

  // ---------- setup ----------

  private applyTheme(config: BioConfig): void {
    const t = config.theme ?? {};
    const s = this.root.style;
    if (t.bg) s.setProperty('--bio-bg', t.bg);
    if (t.fg) s.setProperty('--bio-fg', t.fg);
    if (t.accent) s.setProperty('--bio-accent', t.accent);
    if (t.muted) s.setProperty('--bio-muted', t.muted);
    if (t.divider) s.setProperty('--bio-divider', t.divider);
    if (t.fontHeading) s.setProperty('--bio-font-heading', t.fontHeading);
    if (t.fontBody) s.setProperty('--bio-font-body', t.fontBody);
    if (t.colorScheme) s.colorScheme = t.colorScheme;
  }

  private buildDom(): void {
    this.root.classList.add('bio-stack');
    this.root.classList.toggle('bio-stack--dividers', this.opts.dividers);
    this.root.setAttribute('tabindex', '0');
    this.root.innerHTML = '';

    this.stage = document.createElement('div');
    this.stage.className = 'bio-stack__stage';

    this.cardEls = this.cards.map((c, i) => {
      const elCard = renderCard(c, i);
      this.stage.append(elCard);
      return elCard;
    });
    this.root.append(this.stage);

    // seta minima de "tem mais"
    this.hintEl = document.createElement('button');
    this.hintEl.className = 'bio-stack__hint';
    this.hintEl.setAttribute('type', 'button');
    this.hintEl.setAttribute('aria-label', 'Rolar');
    this.hintEl.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    this.root.append(this.hintEl);
  }

  private bindEvents(): void {
    this.stage.addEventListener('wheel', this.onWheel, { passive: false });
    this.root.addEventListener('pointerdown', this.onPointerDown);
    this.root.addEventListener('pointermove', this.onPointerMove);
    this.root.addEventListener('pointerup', this.onPointerUp);
    this.root.addEventListener('pointercancel', this.onPointerUp);
    this.root.addEventListener('click', this.onClick);
    this.root.addEventListener('keydown', this.onKeyDown);
    this.hintEl.addEventListener('click', () => this.next());
    document.addEventListener('visibilitychange', this.onVisibility);

    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(this.root);
  }

  private onVisibility = (): void => {
    if (document.visibilityState === 'visible') {
      cancelAnimationFrame(this.rafId);
      this.cardEls.forEach(clearRevealStyles);
      this.running = false;
      this.lastRevealed = -1;
      this.ensureLoop();
      this.maybeReveal(true);
    } else {
      this.spring.snap(this.spring.target);
      this.render();
    }
  };

  private measure(): void {
    const r = this.root.getBoundingClientRect();
    this.stageSize = { w: r.width, h: r.height };
    this.render();
  }

  // ---------- navegacao ----------

  get index(): number {
    return Math.round(this.spring.value);
  }

  goTo(index: number): void {
    this.setPos(clamp(index, 0, this.maxPos));
  }

  next(): void {
    this.goTo(Math.round(this.pos) + 1);
  }

  prev(): void {
    this.goTo(Math.round(this.pos) - 1);
  }

  private setPos(v: number): void {
    this.pos = clamp(v, 0, this.maxPos);
    this.spring.setTarget(this.pos);
    this.ensureLoop();
  }

  // ---------- input ----------

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    const unit = this.stageSize.h * 0.5 || 400;
    this.pos = clamp(this.pos + (e.deltaY / unit) * this.opts.scrollSensitivity, 0, this.maxPos);
    this.spring.setTarget(this.pos);
    this.ensureLoop();
    if (this.wheelIdle) clearTimeout(this.wheelIdle);
    this.wheelIdle = setTimeout(() => this.setPos(Math.round(this.pos)), 130);
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    this.pointerActive = true;
    this.pointerId = e.pointerId;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.lastMoveY = e.clientY;
    this.lastMoveT = e.timeStamp;
    this.velocity = 0;
    this.didDrag = false;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.pointerActive || e.pointerId !== this.pointerId) return;
    const dyTotal = e.clientY - this.startY;
    const dxTotal = e.clientX - this.startX;
    if (!this.didDrag && Math.abs(dyTotal) > 8 && Math.abs(dyTotal) > Math.abs(dxTotal)) {
      this.didDrag = true;
      try {
        this.root.setPointerCapture(this.pointerId);
      } catch {
        /* noop */
      }
    }
    if (!this.didDrag) return;
    const h = deckHeight(this.stageSize, this.opts) || 200;
    const dy = e.clientY - this.lastMoveY;
    this.pos = clamp(this.pos - dy / h, 0, this.maxPos);
    this.spring.setTarget(this.pos);
    const dt = Math.max(1, e.timeStamp - this.lastMoveT);
    this.velocity = -dy / h / (dt / 1000);
    this.lastMoveY = e.clientY;
    this.lastMoveT = e.timeStamp;
    this.ensureLoop();
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.pointerActive) return;
    this.pointerActive = false;
    if (this.didDrag) {
      const projected = this.pos + clamp(this.velocity * 0.14, -1.5, 1.5);
      this.setPos(Math.round(projected));
      try {
        this.root.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    }
  };

  private onClick = (e: MouseEvent): void => {
    if (this.didDrag) {
      e.preventDefault();
      e.stopPropagation();
      this.didDrag = false;
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest('[data-cta]')) return; // deixa o link do CTA abrir

    const cardEl = target.closest<HTMLElement>('.bio-card');
    if (!cardEl) {
      this.next();
      return;
    }
    const idx = Number(cardEl.dataset.index);
    const delta = idx - this.spring.value;
    e.preventDefault();
    if (Math.abs(delta) < 0.5) {
      this.openCard(this.cards[idx]); // card grande -> abre o link
    } else if (delta >= this.opts.deckCount + 0.5) {
      this.next(); // faixa fina que espia embaixo -> rola
    } else if (idx <= this.maxPos) {
      this.goTo(idx); // faixa horizontal -> promove pro tamanho grande
    } else {
      this.openCard(this.cards[idx]); // ja' visivel no fim -> abre o link
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    switch (e.key) {
      case 'ArrowDown':
      case 'PageDown':
        e.preventDefault();
        this.next();
        break;
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault();
        this.prev();
        break;
      case 'Home':
        e.preventDefault();
        this.goTo(0);
        break;
      case 'End':
        e.preventDefault();
        this.goTo(this.maxPos);
        break;
    }
  };

  private openCard(card: CardData | undefined): void {
    if (!card) return;
    const href = card.href ?? card.action?.href;
    if (!href) {
      this.next();
      return;
    }
    const target = card.action?.target ?? (href.startsWith('http') ? '_blank' : '_self');
    if (target === '_blank') window.open(href, '_blank', 'noopener');
    else window.location.href = href;
  }

  // ---------- loop / render ----------

  private ensureLoop(): void {
    if (this.running) return;
    this.running = true;
    this.lastT = 0;
    this.rafId = requestAnimationFrame(this.frame);
  }

  private frame = (t: number): void => {
    if (!this.lastT) this.lastT = t;
    const dt = (t - this.lastT) / 1000;
    this.lastT = t;
    this.spring.step(dt);
    this.render();
    this.maybeReveal(false);
    if (this.spring.active || this.pointerActive) {
      this.rafId = requestAnimationFrame(this.frame);
    } else {
      this.running = false;
      this.spring.snap(this.spring.target);
      this.render();
    }
  };

  private render(): void {
    const displayed = this.spring.value;
    for (let i = 0; i < this.cardEls.length; i++) {
      const delta = i - displayed;
      const rect = layoutFor(delta, this.stageSize, this.opts);
      const el = this.cardEls[i];
      el.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0) scale(${rect.scale})`;
      el.style.width = `${rect.w}px`;
      el.style.height = `${rect.h}px`;
      el.style.opacity = String(rect.opacity);
      el.style.zIndex = String(rect.z);
      el.style.pointerEvents = rect.opacity < 0.15 ? 'none' : 'auto';
      const role = roleForDelta(delta, this.opts);
      if (el.dataset.role !== role) el.dataset.role = role;
    }
    this.updateChrome(displayed);
  }

  private updateChrome(displayed: number): void {
    const hasMore = displayed < this.maxPos - 0.05;
    this.hintEl.classList.toggle('is-hidden', !hasMore);
  }

  private maybeReveal(force: boolean): void {
    const idx = Math.round(this.spring.value);
    if (!force && idx === this.lastRevealed) return;
    if (idx < 0 || idx >= this.cardEls.length) return;
    this.lastRevealed = idx;
    if (!this.reduceMotion) revealFeatured(this.cardEls[idx]);
  }

  // ---------- teardown ----------

  destroy(): void {
    cancelAnimationFrame(this.rafId);
    this.ro?.disconnect();
    this.stage.removeEventListener('wheel', this.onWheel);
    this.root.removeEventListener('pointerdown', this.onPointerDown);
    this.root.removeEventListener('pointermove', this.onPointerMove);
    this.root.removeEventListener('pointerup', this.onPointerUp);
    this.root.removeEventListener('pointercancel', this.onPointerUp);
    this.root.removeEventListener('click', this.onClick);
    this.root.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.root.innerHTML = '';
    this.root.classList.remove('bio-stack', 'bio-stack--dividers');
  }
}
