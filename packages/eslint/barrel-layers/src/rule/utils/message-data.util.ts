import { LAYER_ADVICE, OTHER_ADVICE, TEST_CODE_ADVICE } from '../common/barrel-layers.const.ts';
import type { ImportVerdict } from '../common/barrel-layers.type.ts';

type VerdictText = {
  readonly place: string;
  readonly importer: string;
  readonly advice: string;
};

const TEST_LAYER = 'test';

const TEST_CATEGORIES = ['stub', 'test-file'];

const placeOf = ({ layer, categories }: ImportVerdict): string => {
  if (categories.length > 0) return `a file of the category '${categories.join("', '")}'`;

  return layer === undefined ? 'a file in no layer' : `in the layer '${layer}'`;
};

const adviceFor = ({ importerLayer = '', layer, categories }: ImportVerdict): string => {
  const isTestFile = categories.some((category) => TEST_CATEGORIES.includes(category));

  if (isTestFile || layer === TEST_LAYER) return TEST_CODE_ADVICE;

  return LAYER_ADVICE.get(importerLayer) ?? OTHER_ADVICE;
};

/** What the message says about a forbidden import. */
export const verdictText = (verdict: ImportVerdict): VerdictText => {
  const { importerLayer } = verdict;
  const importer = importerLayer === undefined ? 'This file' : `The layer '${importerLayer}'`;
  const text: VerdictText = { place: placeOf(verdict), importer, advice: adviceFor(verdict) };

  return text;
};
