import type { ExportOrigin } from '@lint-suite/rule-internals/common/module-exports.type.ts';
import { exportOrigin } from '@lint-suite/rule-internals/module-exports.ts';
import type { TSESTree } from '@typescript-eslint/utils';

import type { ImportJudge, ImportVerdict, UsedName } from './common/barrel-layers.type.ts';

type LayerCrossing = {
  readonly node: TSESTree.Node;
  readonly origin: ExportOrigin;
  readonly verdict: ImportVerdict;
};

const memberNames = ({ path, members }: UsedName): UsedName[] => {
  const names = members?.() ?? [];
  const withPath = (member: UsedName): UsedName => {
    const name: UsedName = { node: member.node, path: [...path, ...member.path] };

    return name;
  };

  return names.map(withPath);
};

/** The names of one import whose real file is forbidden. `target` is the file that the import names, which is allowed. */
const crossingsOf = (target: string, usedName: UsedName, judge: ImportJudge): LayerCrossing[] => {
  const { node, path } = usedName;
  const origin = exportOrigin(target, path);

  if (!origin) return [];

  const { file, isNamespace } = origin;

  if (file !== target) {
    const verdict = judge(file, path.slice(0, 1));

    if (verdict.isForbidden) return [{ node, origin, verdict }];
  }

  if (!isNamespace) return [];

  return memberNames(usedName).flatMap((member) => crossingsOf(target, member, judge));
};

const isFirst = (crossing: LayerCrossing, index: number, crossings: LayerCrossing[]): boolean => {
  const { node, origin } = crossing;

  // `export *` has one node for all its names, so a file is reported once for it.
  return (
    index ===
    crossings.findIndex((other) => other.origin.file === origin.file && (other.node === node || other.origin.name === origin.name))
  );
};

/** One crossing for each name and real file. */
export const layerCrossings = (target: string, usedNames: UsedName[], judge: ImportJudge): LayerCrossing[] => {
  const crossings = usedNames.flatMap((usedName) => crossingsOf(target, usedName, judge));

  return crossings.filter(isFirst);
};
