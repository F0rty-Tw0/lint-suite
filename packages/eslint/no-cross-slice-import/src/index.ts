import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noCrossSliceImportRule from './rule/no-cross-slice-import.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-cross-slice-import': noCrossSliceImportRule };

/**
 * ESLint plugin providing `no-cross-slice-import`: a feature slice imports another one only through its API, `<slice>/api/index.ts`.
 * A slice is a folder below `src/`, `src/app/` or `src/lib/` that holds a layer folder (`feature`, `domain-logic`, `data-access`
 * or `ui`).
 *
 * Rules:
 * - `no-cross-slice-import`: a slice imports only the API of another slice, in no circle, and nothing of `shell/`. The API only
 *   passes on names that its own slice declares. Below `src/lib/` only two slices that import each other are reported.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noCrossSliceImportRule };

export default plugin;
