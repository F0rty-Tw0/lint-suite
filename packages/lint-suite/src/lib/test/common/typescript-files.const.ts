import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';

const globals: Linter.Globals = { window: 'readonly' };
const languageOptions: Linter.LanguageOptions = { parser: tseslint.parser, globals };

/** Parses `.ts` text without a project, so a spec can lint a path that is not on disk. */
export const TYPESCRIPT_FILES: Linter.Config = { files: ['**/*.ts'], languageOptions };
