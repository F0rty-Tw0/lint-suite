import type { GlobalRestriction } from './preset-options.type.ts';

export const OUTSIDE_MESSAGE = 'Read and write the outside world in data-access/ or config/, and pass the result in.';

const FETCH: GlobalRestriction = { name: 'fetch', message: OUTSIDE_MESSAGE };

export const LAYER_FETCH = { globals: [FETCH], checkGlobalObject: true };
