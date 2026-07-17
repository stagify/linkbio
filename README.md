# linkbio

Monorepo de **bio-links estáticos, modulares e componentizados**. Um engine
reutilizável (`@linkbio/core`) + um site por cliente (`sites/*`). Cada site builda
e faz deploy sozinho, em host próprio.

O link é **full-screen**, em **bandas full-bleed** empilhadas na vertical:
na tela inicial cabem **N bandas inteiras + 1 faixa fina** com uma seta indicando
que dá pra rolar. Rolar/arrastar **empurra uma banda na outra** com física de mola
(spring). Tudo em estilo editorial, minimalista, sem controles/bullets.
Animações com **[anime.js v4](https://animejs.com/)** + spring próprio.

## Estrutura

```
linkbio/
├── packages/
│   └── core/                 # @linkbio/core — engine (framework-free)
│       └── src/
│           ├── index.ts      # API pública: createBioStack + tipos
│           ├── types.ts      # BioConfig, CardData, StackOptions...
│           ├── stack/
│           │   ├── BioStack.ts   # engine: estado, input, loop, render
│           │   ├── layout.ts     # matemática das bandas (delta -> retângulo)
│           │   └── spring.ts     # integrador de mola (física do scroll)
│           ├── cards/renderCard.ts   # variantes: editorial/post/cover/link/profile
│           ├── anim/reveal.ts        # micro-animações (anime.js v4)
│           └── styles/               # tokens + CSS do stack
└── sites/
    └── exemplo/              # um bio-link (copie para criar outro cliente)
        └── src/
            ├── content.ts    # << ÚNICO arquivo que você edita por cliente
            ├── main.ts       # mount
            └── theme.css     # reset + full-screen
```

## Rodar

```bash
pnpm install
pnpm dev            # sobe o site "exemplo" (Vite) em http://localhost:5173
pnpm typecheck      # checa tipos de tudo
pnpm build          # builda todos os sites (estático em cada sites/*/dist)
```

## Criar um bio-link novo (por cliente)

```bash
pnpm new:site cliente-x
pnpm install
pnpm --filter cliente-x dev
```

Depois edite só **`sites/cliente-x/src/content.ts`**. Nada de construtor visual:
é um objeto de dados.

### Exemplo de conteúdo

```ts
import type { BioConfig } from '@linkbio/core';

export const config: BioConfig = {
  theme: { bg: '#08080a', fg: '#f4f4f2', accent: '#dcff3c', colorScheme: 'dark' },
  options: { visibleCards: 3, peek: 46, dividers: true },
  cards: [
    {
      id: 'capa',
      variant: 'editorial',        // editorial | post | cover | link | profile
      align: 'center',             // center | left | bottom
      eyebrow: 'Mais que marketing',
      title: 'Não vendemos posts.<br><b>Vendemos direção.</b>',
      body: 'Uma frase de apoio curta.',
      background: { gradient: 'linear-gradient(150deg,#2a2a30,#0a0a0d)' },
      action: { label: 'Entenda o processo', href: 'https://...', style: 'outline' },
      href: 'https://...',
    },
    // ...mais bandas
  ],
};
```

## Deploy (cada site em um host)

Cada site é estático. Builde e suba o `dist/`:

```bash
pnpm --filter cliente-x build      # gera sites/cliente-x/dist
```

- **Netlify/Vercel/Cloudflare Pages**: base directory `sites/cliente-x`,
  build `pnpm --filter cliente-x build`, publish `sites/cliente-x/dist`.
- **GitHub Pages / S3 / qualquer host estático**: suba o conteúdo de `dist/`.

Correções no engine (`packages/core`) valem para todos os sites de uma vez.

## Como o layout funciona (resumo técnico)

- Cada banda tem `delta = índiceDaBanda − posiçãoAtual` (posição é contínua).
- `delta 0..N−1` = bandas visíveis; `delta N` = faixa fina que espia; `delta < 0` =
  saindo pelo topo. `layout.ts` converte `delta` → `{x,y,w,h,opacity,scale}`.
- `spring.ts` move a posição rumo ao alvo (scroll/clique) com inércia natural.
- Bandas iguais que transladam ⇒ o efeito de "empurrar um no outro" é contínuo.

## Opções (`StackOptions`)

| opção            | default | o que faz                                   |
| ---------------- | ------- | ------------------------------------------- |
| `visibleCards`   | `3`     | quantas bandas inteiras cabem na tela       |
| `peek`           | `46`    | altura (px) da faixa fina com a seta        |
| `dividers`       | `true`  | linha fina entre as bandas                  |
| `stiffness`      | `190`   | rigidez da mola (maior = mais seco)         |
| `damping`        | `26`    | amortecimento da mola                       |
| `scrollSensitivity` | `1`  | sensibilidade do scroll/wheel               |
```
