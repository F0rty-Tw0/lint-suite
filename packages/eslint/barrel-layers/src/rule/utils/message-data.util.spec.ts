import { describe, expect, it } from 'vitest';

import type { ImportVerdict } from '../common/barrel-layers.type.ts';
import { verdictText } from './message-data.util.ts';

const VERDICT: ImportVerdict = { isForbidden: true, importerLayer: 'ui', layer: 'domain-logic', categories: [] };

describe('FEATURE: text of a verdict', () => {
  describe('GIVEN a file in a known layer', () => {
    it('WHEN it imports a forbidden layer THEN the text names both and says what to do', () => {
      const text = verdictText(VERDICT);

      expect(text).toStrictEqual({
        place: "in the layer 'domain-logic'",
        importer: "The layer 'ui'",
        advice: 'Pass the value in as an input, or inject the service in `feature`.'
      });
    });
  });

  describe('GIVEN a layer that only the config of the consumer knows', () => {
    it('WHEN it imports a forbidden layer THEN the advice fits any layer', () => {
      const { advice } = verdictText({ ...VERDICT, importerLayer: 'widgets' });

      expect(advice).toBe('Pass the value in, or move the code to a layer that may import it.');
    });
  });

  describe('GIVEN a policy about file categories', () => {
    it('WHEN the file is a stub THEN the advice is about test code', () => {
      const text = verdictText({ ...VERDICT, importerLayer: undefined, layer: undefined, categories: ['stub'] });

      expect(text).toStrictEqual({
        place: "a file of the category 'stub'",
        importer: 'This file',
        advice: 'Import it only in test code, and keep it out of the barrel.'
      });
    });

    it('WHEN the category is another one THEN the advice is not about test code', () => {
      const { advice } = verdictText({ ...VERDICT, importerLayer: undefined, categories: ['legacy', 'old'] });

      expect(advice).toBe('Pass the value in, or move the code to a layer that may import it.');
    });
  });

  describe('GIVEN a forbidden file in no layer', () => {
    it('WHEN the text is made THEN the place says so', () => {
      const { place } = verdictText({ ...VERDICT, layer: undefined });

      expect(place).toBe('a file in no layer');
    });
  });
});
