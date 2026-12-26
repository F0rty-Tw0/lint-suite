import type {
  ConstraintSet,
  EdgeReport,
  NpmTarget,
  Project,
  ProjectTarget,
  RuleOptions,
  Target
} from './common/modular-boundaries.type.ts';
import { findConstraintViolation } from './utils/edge-constraints.util.ts';
import { bannedExternalReport, isDeclaredIn, undeclaredDependencyReport } from './utils/external-imports.util.ts';
import { packageNameOf } from './utils/resolve-target.util.ts';

type CheckEdgeInput = {
  source: Project;
  target: Target;
  readonly specifier: string;
  constraints: ConstraintSet;
  options: RuleOptions;
  reachesSource?: () => boolean;
  cyclePath?: () => string[];
};

const undeclaredReport = (input: CheckEdgeInput, name: string): EdgeReport | undefined => {
  if (input.options.checkUndeclaredDependencies === false) return undefined;

  return undeclaredDependencyReport(input.source, name);
};

const checkNpmEdge = (input: CheckEdgeInput, target: NpmTarget): EdgeReport | undefined => {
  const { source, constraints, specifier } = input;
  const matched = constraints.sourceMatches.get(source) ?? [];
  const { patterns } = constraints;
  const banned = bannedExternalReport(matched, source, specifier, patterns);

  if (banned) return banned;

  return undeclaredReport(input, target.name);
};

const circularReport = (input: CheckEdgeInput, target: Project): EdgeReport | undefined => {
  const { source, options, reachesSource, cyclePath } = input;
  const isDisabled = options.checkCircularDependencies === false;

  if (isDisabled) return undefined;

  const reaches = reachesSource?.();

  if (!reaches) return undefined;

  const ids = cyclePath?.() ?? [source.id, target.id, source.id];
  const data = { source: source.id, target: target.id, path: ids.join(' -> ') };
  const report: EdgeReport = { messageId: 'noCircularDependencies', data };

  return report;
};

/** An alias whose own name is declared installs the package under that name, which counts too. */
const undeclaredAliasReport = (input: CheckEdgeInput, name: string): EdgeReport | undefined => {
  const { source, specifier, options } = input;
  const isDisabled = options.checkUndeclaredDependencies === false;
  const names = [name, packageNameOf(specifier)];
  const isDeclared = names.some((candidate) => isDeclaredIn(source, candidate));

  if (isDisabled || isDeclared) return undefined;

  const data = { specifier, name, source: source.id };
  const report: EdgeReport = { messageId: 'undeclaredAliasDependency', data };

  return report;
};

const packageImportReport = (input: CheckEdgeInput, target: ProjectTarget): EdgeReport | undefined => {
  const { packageName } = target.project;
  const { hasOwnPackageJson } = input.source;

  if (!hasOwnPackageJson || packageName === undefined) return undefined;

  if (target.via === 'alias') return undeclaredAliasReport(input, packageName);

  return undeclaredReport(input, packageName);
};

const mistypedTagReport = (constraints: ConstraintSet, source: Project, target: Project): EdgeReport | undefined => {
  const project = constraints.mistypedTags.has(source) ? source : target;
  const mistyped = constraints.mistypedTags.get(project);

  if (!mistyped) return undefined;

  const { tag, known } = mistyped;
  const data = { source: source.id, target: target.id, project: project.id, tag, known };
  const report: EdgeReport = { messageId: 'mistypedTag', data };

  return report;
};

const crossProjectReport = (input: CheckEdgeInput, target: ProjectTarget): EdgeReport | undefined => {
  const { source, constraints } = input;
  const project = target.project;
  const undeclared = packageImportReport(input, target);

  if (undeclared) return undeclared;

  const circular = circularReport(input, project);

  if (circular) return circular;

  const mistyped = mistypedTagReport(constraints, source, project);

  if (mistyped) return mistyped;

  const isMatched = constraints.eslintSourceMatched.has(source);
  const isUntagged = constraints.hasEslintConstraints && !isMatched;
  const edge = { source, target: project };

  if (!isUntagged) return findConstraintViolation(constraints, edge);

  const data = { source: source.id, target: project.id };
  const report: EdgeReport = {
    messageId: 'projectWithoutTagsCannotHaveDependencies',
    data
  };

  return report;
};

const checkProjectEdge = (input: CheckEdgeInput, target: ProjectTarget): EdgeReport | undefined => {
  const { source, specifier } = input;
  const isRelative = target.via === 'relative';
  const isSelf = target.project === source;

  if (isSelf && isRelative) return undefined;

  if (isSelf) {
    const data = { source: source.id, specifier };
    const report: EdgeReport = {
      messageId: 'noSelfCircularDependencies',
      data
    };

    return report;
  }

  if (!isRelative) return crossProjectReport(input, target);

  const data = { source: source.id, target: target.project.id };
  const report: EdgeReport = {
    messageId: 'noRelativeOrAbsoluteImportsAcrossLibraries',
    data
  };

  return report;
};

/** README § Checks, steps 1–8: at most one report per edge, earliest step wins. */
export const checkEdge = (input: CheckEdgeInput): EdgeReport | undefined => {
  const { target } = input;

  if (target.kind === 'skip') return undefined;

  if (target.kind === 'npm') return checkNpmEdge(input, target);

  return checkProjectEdge(input, target);
};
