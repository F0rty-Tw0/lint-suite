declare module 'eslint-plugin-import-x' {
  import type { Linter, Rule } from 'eslint';

  type ImportXFlatConfigs = {
    recommended: Linter.Config;
    errors: Linter.Config;
    warnings: Linter.Config;
    react: Linter.Config;
    'react-native': Linter.Config;
    electron: Linter.Config;
    typescript: Linter.Config;
    [key: string]: Linter.Config;
  };

  export const flatConfigs: ImportXFlatConfigs;

  export const rules: Record<string, Rule.RuleModule>;
}
