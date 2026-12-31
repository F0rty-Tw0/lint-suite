import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

import type { BuildTarget } from '../common/no-unstyled-classes.type.ts';
import { isRecord } from './record.util.ts';

const recordsIn = (value: unknown): Record<string, unknown>[] => {
  const entries: unknown[] = [value];

  return entries.flat().filter(isRecord);
};

const isDefaultFor = (key: string, targets: BuildTarget[]): boolean => {
  const isMatch = compileGlobs([key]);
  const names = targets.map(({ name }) => name);
  const executors = targets.flatMap(({ settings }) => [settings['executor'], settings['builder']]);

  return executors.includes(key) || names.some(isMatch);
};

/**
 * The entries of `targetDefaults` in an `nx.json` that count for a project with `targets`. The filters of a list are not read:
 * a default too many can only hide a report.
 */
export const targetDefaults = (nxJson: unknown, targets: BuildTarget[]): BuildTarget[] => {
  if (!isRecord(nxJson)) return [];

  const { targetDefaults: declared } = nxJson;

  if (!isRecord(declared)) return [];

  const defaults: BuildTarget[] = [];

  for (const [name, value] of Object.entries(declared)) {
    const isCounted = isDefaultFor(name, targets);

    if (!isCounted) continue;

    for (const settings of recordsIn(value)) defaults.push({ name, settings });
  }

  return defaults;
};
