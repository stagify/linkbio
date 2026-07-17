/**
 * CONTEUDO DO BIO-LINK.
 * =====================
 * Unico arquivo que voce edita por cliente: e' 100% dados. Sem construtor visual.
 *
 * Layout: card 0 = GRANDE vertical (topo). Cards 1 e 2 = faixas horizontais.
 * Depois vem 1 faixa fina espiando com a seta. Role/clique pra navegar.
 *
 * `title` aceita HTML simples: <b> deixa em negrito, <em> pinta na cor de acento.
 * Para usar FOTO real, troque `background.image` por uma URL (ex: '/foto.jpg'
 * colocada em sites/exemplo/public/).
 */
import type { BioConfig } from '@linkbio/core';

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** Fundo editorial (imagem 3): cinza claro, grid, bolinha amarela e uma
 *  silhueta escura embaixo pra segurar o texto branco. Troque pela foto real. */
function editorialPhoto(): string {
  return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 1060'>
    <rect width='800' height='1060' fill='#c8c6bf'/>
    <g stroke='rgba(18,18,18,.26)' stroke-width='1.3' fill='none'>
      <circle cx='400' cy='430' r='300'/>
      <line x1='58' y1='60' x2='58' y2='1000'/>
      <line x1='742' y1='60' x2='742' y2='1000'/>
      <line x1='58' y1='60' x2='742' y2='60'/>
    </g>
    <circle cx='688' cy='120' r='30' fill='#dcff3c'/>
    <g fill='#171717'>
      <path d='M150 1060 C 150 905, 250 865, 400 865 C 550 865, 650 905, 650 1060 Z'/>
      <circle cx='400' cy='745' r='106'/>
    </g>
    <rect width='800' height='1060' fill='url(#v)'/>
    <defs><linearGradient id='v' x1='0' y1='0' x2='0' y2='1'>
      <stop offset='.35' stop-color='rgba(0,0,0,0)'/>
      <stop offset='1' stop-color='rgba(0,0,0,.5)'/>
    </linearGradient></defs>
  </svg>`);
}

/** Fundo metalico com paineis inclinados (imagem 1). */
function metalChevron(): string {
  const W = 1200, H = 675, slant = 300, bw = 140;
  let bars = '';
  for (let i = -2; i < 11; i++) {
    const x = i * (bw * 1.5);
    const op = 0.35 + (i % 2 === 0 ? 0.32 : 0);
    bars += `<polygon points='${x},0 ${x + bw},0 ${x + bw + slant},${H} ${x + slant},${H}' fill='url(#bar)' opacity='${op}'/>`;
  }
  return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}'>
    <defs>
      <linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#26262b'/><stop offset='.55' stop-color='#101013'/><stop offset='1' stop-color='#050506'/>
      </linearGradient>
      <linearGradient id='bar' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stop-color='rgba(255,255,255,.17)'/><stop offset='.5' stop-color='rgba(255,255,255,.03)'/><stop offset='1' stop-color='rgba(0,0,0,.28)'/>
      </linearGradient>
      <radialGradient id='h' cx='.82' cy='.12' r='.7'>
        <stop offset='0' stop-color='rgba(255,255,255,.20)'/><stop offset='1' stop-color='rgba(255,255,255,0)'/>
      </radialGradient>
    </defs>
    <rect width='${W}' height='${H}' fill='url(#bg)'/>
    ${bars}
    <rect width='${W}' height='${H}' fill='url(#h)'/>
  </svg>`);
}

/** Fundo escuro liso com brilho suave (imagem 2). */
function metalDark(): string {
  return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 675'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#1b1b20'/><stop offset='.6' stop-color='#0c0c0f'/><stop offset='1' stop-color='#050506'/>
      </linearGradient>
      <radialGradient id='s' cx='.28' cy='.35' r='.6'>
        <stop offset='0' stop-color='rgba(255,255,255,.13)'/><stop offset='1' stop-color='rgba(255,255,255,0)'/>
      </radialGradient>
    </defs>
    <rect width='1200' height='675' fill='url(#g)'/>
    <ellipse cx='360' cy='240' rx='620' ry='360' fill='url(#s)'/>
  </svg>`);
}

const avatar = uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>
  <rect width='120' height='120' rx='60' fill='#1c1c20'/>
  <circle cx='60' cy='60' r='30' fill='none' stroke='#dcff3c' stroke-width='3'/>
  <text x='50%' y='58%' font-size='42' text-anchor='middle' dominant-baseline='middle' fill='#f4f4f2' font-family='sans-serif' font-weight='700'>A</text>
</svg>`);

export const config: BioConfig = {
  profile: { name: 'Avante', handle: '@avante.plataforma', avatar },

  theme: {
    bg: '#08080a',
    fg: '#f4f4f2',
    accent: '#dcff3c',
    muted: 'rgba(244,244,242,0.58)',
    divider: 'rgba(255,255,255,0.12)',
    colorScheme: 'dark',
  },

  options: {
    featuredRatio: 0.56, // card grande ocupa ~56% da tela
    deckCount: 2, // 2 faixas horizontais embaixo
    peek: 46, // faixa fina com a seta
    dividers: true,
    stiffness: 190,
    damping: 26,
  },

  cards: [
    // 0 — CARD GRANDE VERTICAL (formato da imagem 3)
    {
      id: 'stories',
      variant: 'cover',
      align: 'bottom',
      eyebrow: 'O Quarto & o Orelhão · 10/10',
      title: 'Se essa conversa te serviu, compartilha nos <em>stories</em>.',
      subtitle: 'Vamos caminhar com as duas pernas.',
      background: { image: editorialPhoto(), overlay: 0.08 },
      href: 'https://instagram.com',
    },

    // 1 — FAIXA HORIZONTAL (imagem 1)
    {
      id: 'direcao',
      variant: 'editorial',
      align: 'center',
      eyebrow: 'Mais que marketing',
      title: 'Não vendemos posts. <b>Vendemos direção.</b>',
      body: 'Posts, anúncios e design são meios. O que sustenta uma marca é a lógica por trás das decisões.',
      background: { image: metalChevron(), overlay: 0.12 },
      action: { label: 'Entenda o processo', href: 'https://example.com', style: 'outline', icon: '&#9678;' },
      href: 'https://example.com',
    },

    // 2 — FAIXA HORIZONTAL (imagem 2)
    {
      id: 'vendas',
      variant: 'post',
      align: 'left',
      eyebrow: '@avante.plataforma',
      logo: avatar,
      title: 'Você quer <b>aumentar suas vendas</b> online?',
      subtitle: 'Comece pelo design.',
      background: { image: metalDark(), overlay: 0.12 },
      href: 'https://example.com/vendas',
    },

    // 3+ — links secundarios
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
