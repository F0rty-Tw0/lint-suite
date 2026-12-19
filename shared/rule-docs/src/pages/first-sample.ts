import type { RulePage, SampleFile } from '../common/rule-docs.type.ts';

/** Names the file of a single-file example, both when it is linted and when it is printed. */
export const firstSampleOf = ({ id, samples }: RulePage): SampleFile => {
  const [sample] = samples;

  if (!sample) throw new Error(`The page ${id} has no sample file`);

  return sample;
};
