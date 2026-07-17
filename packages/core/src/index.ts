/**
 * @linkbio/core — engine de bio-links em cards com fisica de mola.
 *
 * Uso tipico (no site do cliente):
 *   import { createBioStack } from '@linkbio/core';
 *   import '@linkbio/core/styles.css';
 *   createBioStack(document.querySelector('#app')!, config);
 */
export { createBioStack } from './stack/BioStack';
export type {
  BioConfig,
  BioTheme,
  StackOptions,
  CardData,
  CardVariant,
  CardAction,
  CardBackground,
  BioStackInstance,
} from './types';
