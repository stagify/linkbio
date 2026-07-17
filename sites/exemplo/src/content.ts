/**
 * CONTEUDO DO BIO-LINK.
 * =====================
 * Unico arquivo que voce edita por cliente: e' 100% dados. Sem construtor visual.
 * Troque textos, cores, imagens, ordem e variante das bandas.
 *
 * `title` aceita HTML simples (<br>, <b>) porque e' conteudo confiavel do dev.
 */
import type { BioConfig } from '@linkbio/core';

/** Fundo "metalico" escuro (troque por foto real via background.image). */
function metalCover(seed = 0): string {
  const rot = 120 + seed * 40;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 900'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1' gradientTransform='rotate(${rot} .5 .5)'>
        <stop offset='0' stop-color='#3a3a40'/>
        <stop offset='.45' stop-color='#161619'/>
        <stop offset='1' stop-color='#050506'/>
      </linearGradient>
      <radialGradient id='h' cx='.74' cy='.2' r='.7'>
        <stop offset='0' stop-color='rgba(255,255,255,.22)'/>
        <stop offset='1' stop-color='rgba(255,255,255,0)'/>
      </radialGradient>
    </defs>
    <rect width='900' height='900' fill='url(#g)'/>
    <rect width='900' height='900' fill='url(#h)'/>
    <g fill='none' stroke='rgba(255,255,255,.10)' stroke-width='1.2'>
      <circle cx='450' cy='430' r='300'/>
      <line x1='0' y1='215' x2='900' y2='215'/>
      <line x1='0' y1='685' x2='900' y2='685'/>
    </g>
    <circle cx='760' cy='150' r='26' fill='#dcff3c'/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const avatar = (() => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>
    <rect width='120' height='120' rx='60' fill='#1c1c20'/>
    <circle cx='60' cy='60' r='30' fill='none' stroke='#dcff3c' stroke-width='3'/>
    <text x='50%' y='58%' font-size='44' text-anchor='middle' dominant-baseline='middle' fill='#f4f4f2' font-family='sans-serif' font-weight='700'>A</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
})();

export const config: BioConfig = {
  profile: { name: 'Avante', handle: '@avante.plataforma', avatar },

  theme: {
    bg: '#08080a',
    fg: '#f4f4f2',
    accent: '#dcff3c',
    muted: 'rgba(244,244,242,0.56)',
    divider: 'rgba(255,255,255,0.10)',
    colorScheme: 'dark',
  },

  options: {
    visibleCards: 3,
    peek: 46,
    dividers: true,
    stiffness: 190,
    damping: 26,
  },

  cards: [
    {
      id: 'direcao',
      variant: 'editorial',
      align: 'center',
      eyebrow: 'Mais que marketing',
      title: 'Não vendemos posts.<br><b>Vendemos direção.</b>',
      body: 'Posts, anúncios e design são meios. O que sustenta uma marca é a lógica por trás das decisões.',
      background: { gradient: 'linear-gradient(150deg,#2a2a30,#111114 58%,#050506)' },
      action: { label: 'Entenda o processo', href: 'https://example.com', style: 'outline', icon: '&#9678;' },
      href: 'https://example.com',
    },
    {
      id: 'vendas',
      variant: 'post',
      align: 'left',
      eyebrow: '@avante.plataforma',
      logo: avatar,
      title: 'Você quer <b>aumentar suas vendas</b> online?',
      subtitle: 'Comece pelo design.',
      background: { gradient: 'linear-gradient(120deg,#101014,#242429 90%)' },
      href: 'https://example.com/vendas',
    },
    {
      id: 'stories',
      variant: 'cover',
      align: 'bottom',
      eyebrow: '#03 · 10 / 10',
      title: 'Se essa conversa te serviu,<br>compartilha nos <b>stories</b>.',
      subtitle: 'Vamos caminhar com as duas pernas.',
      background: { image: metalCover(1), overlay: 0.2 },
      href: 'https://example.com/stories',
    },
    {
      id: 'news',
      variant: 'link',
      title: 'Newsletter semanal',
      subtitle: 'Bastidores + estudos de caso',
      action: { label: 'Assinar', href: 'https://example.com/news', icon: '&#9993;' },
      href: 'https://example.com/news',
      background: { gradient: 'linear-gradient(120deg,#0d0d10,#17171b)' },
    },
    {
      id: 'whatsapp',
      variant: 'link',
      title: 'Fale com a gente',
      subtitle: 'Orçamentos e parcerias',
      action: { label: 'WhatsApp', href: 'https://wa.me/000000000', icon: '&#128172;' },
      href: 'https://wa.me/000000000',
      background: { gradient: 'linear-gradient(120deg,#0d0d10,#17171b)' },
      accent: '#25d366',
    },
    {
      id: 'perfil',
      variant: 'profile',
      align: 'center',
      logo: avatar,
      title: 'Avante',
      subtitle: '@avante.plataforma',
      background: { gradient: 'linear-gradient(160deg,#1a1a1f,#08080a)' },
      actions: [
        { label: 'Instagram', href: 'https://instagram.com', style: 'outline' },
        { label: 'Portfólio', href: 'https://example.com/work', style: 'outline' },
        { label: 'Site oficial', href: 'https://example.com', style: 'solid' },
      ],
    },
  ],
};
