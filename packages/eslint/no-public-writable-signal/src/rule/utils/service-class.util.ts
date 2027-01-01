import { classDecorators } from '@lint-suite/rule-internals/utils/class-decorators.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { SERVICE_DECORATORS, TEMPLATE_DECORATORS } from '../common/no-public-writable-signal.const.ts';
import type { ClassNode, PackageNames } from '../common/no-public-writable-signal.type.ts';
import { isImportedFrom } from './imported-name.util.ts';

const hasDecorator = (node: ClassNode, names: PackageNames, sourceCode: TSESLint.SourceCode): boolean => {
  const isNamed = ({ expression }: TSESTree.Decorator): boolean => {
    return expression.type === TSESTree.AST_NODE_TYPES.CallExpression && isImportedFrom(names, expression.callee, sourceCode);
  };

  return classDecorators(node).some(isNamed);
};

/** A class with `@Service()` or `@Injectable()` that is no component, directive or pipe. */
export const isServiceClass = (node: ClassNode, sourceCode: TSESLint.SourceCode): boolean => {
  return hasDecorator(node, SERVICE_DECORATORS, sourceCode) && !hasDecorator(node, TEMPLATE_DECORATORS, sourceCode);
};
