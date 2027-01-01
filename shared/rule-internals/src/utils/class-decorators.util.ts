import type { TSESTree } from '@typescript-eslint/utils';

type Decorated = { readonly decorators?: TSESTree.Decorator[] };

/** The decorators of a class. The default parser of ESLint reads only JavaScript and leaves the field out. */
export const classDecorators = ({ decorators }: Decorated): TSESTree.Decorator[] => decorators ?? [];
