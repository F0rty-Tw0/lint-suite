import { exportedNames } from '@lint-suite/rule-internals/module-exports.ts';
import { moduleName } from '@lint-suite/rule-internals/utils/module-name.util.ts';
import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import type { ImportStatement, UsedName } from './common/barrel-layers.type.ts';
import { importSpecifiers, importedNames, reExportedNames } from './utils/statement-names.util.ts';
import { dynamicImportNames, importTypeNames, namesReadFromVariable } from './utils/used-names.util.ts';

const everyName = (node: TSESTree.Node, target: string): UsedName[] => {
  const toUsedName = (name: string): UsedName => {
    const usedName: UsedName = { node, path: [name] };

    return usedName;
  };

  return exportedNames(target).map(toUsedName);
};

/** Listeners that describe each import and export with a source as `boundaries/dependencies` describes it. */
export const importStatements = (
  sourceCode: Readonly<TSESLint.SourceCode>,
  visit: (statement: ImportStatement) => void
): TSESLint.RuleListener => {
  const listeners: TSESLint.RuleListener = {
    ImportDeclaration(node): void {
      const specifiers = importSpecifiers(node);
      const usedNames = (): UsedName[] => importedNames(sourceCode, node);

      visit({ sourceNode: node.source, kind: node.importKind, nodeKind: 'import', specifiers, usedNames });
    },
    ExportNamedDeclaration(node): void {
      if (!node.source) return;

      const specifiers = node.specifiers.map(({ exported }) => moduleName(exported));
      const usedNames = (): UsedName[] => reExportedNames(node);

      visit({ sourceNode: node.source, kind: node.exportKind, nodeKind: 'export', specifiers, usedNames });
    },
    ExportAllDeclaration(node): void {
      const usedNames = (target: string): UsedName[] => everyName(node.source, target);

      visit({ sourceNode: node.source, kind: node.exportKind, nodeKind: 'export', specifiers: [], usedNames });
    },
    ImportExpression(node): void {
      const usedNames = (): UsedName[] => dynamicImportNames(sourceCode, node);

      visit({ sourceNode: node.source, kind: 'value', nodeKind: 'dynamic-import', specifiers: [], usedNames });
    },
    TSImportType(node): void {
      const usedNames = (): UsedName[] => importTypeNames(node);

      visit({ sourceNode: node.source, kind: 'type', nodeKind: 'dynamic-import', specifiers: [], usedNames });
    },
    TSImportEqualsDeclaration(node): void {
      const { id, importKind, moduleReference } = node;

      // `import a = ns.b` has no source.
      if (moduleReference.type !== AST_NODE_TYPES.TSExternalModuleReference) return;

      const usedNames = (): UsedName[] => namesReadFromVariable(sourceCode, node, id.name);

      visit({ sourceNode: moduleReference.expression, kind: importKind, nodeKind: 'require', specifiers: [], usedNames });
    }
  };

  return listeners;
};
