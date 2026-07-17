import { createBioStack } from '@linkbio/core';
import '@linkbio/core/styles.css';
import './theme.css';
import { config } from './content';

const app = document.querySelector<HTMLElement>('#app');
if (app) {
  const bio = createBioStack(app, config);
  // exposto so' para debug em dev (nao vai pra producao)
  if (import.meta.env.DEV) {
    (window as unknown as { __bio: unknown }).__bio = bio;
  }
}
