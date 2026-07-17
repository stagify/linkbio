/**
 * Tipos publicos do @linkbio/core.
 *
 * Um bio-link e' descrito 100% por dados (BioConfig). Nada de construtor visual:
 * o cliente/dev edita um objeto de configuracao e o engine renderiza.
 *
 * Layout: bandas full-bleed (100% da largura, sem margens/gaps) empilhadas na
 * vertical. Na tela inicial cabem N bandas inteiras + 1 faixa fina com uma seta
 * indicando que da' pra rolar. Rolar empurra uma banda na outra (fisica de mola).
 */

/** Variantes de card disponiveis. Cada uma tem um layout de conteudo diferente. */
export type CardVariant =
  | 'editorial' // banda editorial: eyebrow em pill, titulo grande, cta. Estilo post.
  | 'post' // media + texto (avatar/logo opcional). Estilo post de rede social.
  | 'cover' // imagem/gradiente cobrindo tudo, texto sobreposto embaixo.
  | 'link' // faixa compacta focada num link/acao.
  | 'profile'; // avatar/logo, nome e uma lista de links.

/** Alinhamento do conteudo dentro da banda. */
export type CardAlign = 'center' | 'left' | 'bottom';

/** Como preencher o fundo de uma banda. */
export interface CardBackground {
  color?: string;
  /** Gradiente CSS completo, ex: "linear-gradient(135deg,#111,#333)". */
  gradient?: string;
  /** URL de imagem de fundo (cover). */
  image?: string;
  /** Overlay escuro por cima da imagem, 0..1. Ajuda legibilidade. */
  overlay?: number;
  /** Blur no fundo, em px. */
  blur?: number;
}

/** Acao/link associada a uma banda ou botao. */
export interface CardAction {
  label: string;
  href: string;
  target?: '_blank' | '_self';
  style?: 'solid' | 'outline' | 'ghost';
  /** emoji ou html curto de icone. */
  icon?: string;
}

/** Uma banda do stack. */
export interface CardData {
  /** Identificador estavel e unico dentro do bio-link. */
  id: string;
  variant: CardVariant;

  eyebrow?: string; // linha pequena (vira pill) acima do titulo
  title?: string;
  subtitle?: string;
  body?: string;

  image?: string;
  logo?: string;
  images?: string[];

  background?: CardBackground;
  /** Alinhamento do conteudo. default depende da variante. */
  align?: CardAlign;

  action?: CardAction;
  actions?: CardAction[];
  /** Torna a banda inteira clicavel para este destino. */
  href?: string;

  accent?: string;
  textColor?: string;
  className?: string;
}

/** Tema visual do bio-link (mapeia para CSS custom properties). */
export interface BioTheme {
  bg?: string;
  fg?: string;
  accent?: string;
  muted?: string;
  fontHeading?: string;
  fontBody?: string;
  /** cor das linhas divisorias entre bandas. */
  divider?: string;
  colorScheme?: 'dark' | 'light';
}

/** Ajustes finos do comportamento do stack. */
export interface StackOptions {
  /** Fracao da area util ocupada pelo card grande (vertical) do topo. default .56 */
  featuredRatio?: number;
  /** Quantas faixas horizontais ficam embaixo do card grande. default 2 */
  deckCount?: number;
  /** Altura (px) da faixa fina de "tem mais" que espia embaixo. default 46 */
  peek?: number;
  /** Sensibilidade do scroll/wheel. default 1 */
  scrollSensitivity?: number;
  /** Rigidez da mola. default 190 */
  stiffness?: number;
  /** Amortecimento da mola. default 26 */
  damping?: number;
  /** Linha fina dividindo as bandas. default true */
  dividers?: boolean;
}

/** Configuracao completa de um bio-link. */
export interface BioConfig {
  profile?: {
    name?: string;
    handle?: string;
    avatar?: string;
  };
  theme?: BioTheme;
  options?: StackOptions;
  cards: CardData[];
}

/** Handle retornado por createBioStack para controle programatico. */
export interface BioStackInstance {
  goTo(index: number): void;
  next(): void;
  prev(): void;
  readonly index: number;
  destroy(): void;
}
