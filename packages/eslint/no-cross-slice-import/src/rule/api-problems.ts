import type { TSESTree } from '@typescript-eslint/utils';

import { foreignOrigin } from './api-origin.ts';
import type { ApiIndexFile, ApiProblem, TakenName } from './common/no-cross-slice-import.type.ts';
import { listedExports, statementProblem, statementSource, takenNames } from './utils/api-statements.util.ts';

const foreignName = (apiIndex: ApiIndexFile, taken: TakenName): ApiProblem[] => {
  const origin = foreignOrigin(apiIndex, taken);

  if (origin === undefined) return [];

  const { node, name } = taken;
  const data = { name, origin, slice: apiIndex.slice };

  return [{ node, messageId: 'apiForeignName', data }];
};

/** What is wrong with the statements of an API index. `reported` holds the sources that have a report already. */
export const apiProblems = (
  apiIndex: ApiIndexFile,
  statements: TSESTree.ProgramStatement[],
  reported: ReadonlySet<TSESTree.Node>
): ApiProblem[] => {
  const listed = listedExports(statements);
  const { slice } = apiIndex;
  const data = { slice };

  const isOpen = (statement: TSESTree.ProgramStatement): boolean => {
    const source = statementSource(statement);

    if (!source) return true;

    return !reported.has(source);
  };

  const problemsOf = (statement: TSESTree.ProgramStatement): ApiProblem[] => {
    const messageId = statementProblem(statement, listed);

    if (messageId) return [{ node: statement, messageId, data }];

    return takenNames(statement).flatMap((taken) => foreignName(apiIndex, taken));
  };

  return statements.filter(isOpen).flatMap(problemsOf);
};
