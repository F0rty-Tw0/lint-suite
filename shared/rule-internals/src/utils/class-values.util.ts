import type { TmplAstBoundAttribute } from '@angular/compiler';

import type { ClassAttributeHost } from '../common/class-usage.type.ts';

const WHITESPACE = /\s+/u;
const STATIC_NG_CLASS = 'ngClass';
const CLASS_VALUE_KEYS = ['class', 'attr.class', 'ngClass', 'className', 'classList'];

/** True for a binding whose value is the class list of the element, by any of the names that Angular and the DOM give it. */
export const isClassValue = (input: TmplAstBoundAttribute): boolean => {
  const key = input.keySpan.details ?? input.name;

  return CLASS_VALUE_KEYS.includes(key);
};

/** The names in an `ngClass` attribute without brackets. `templateClasses` leaves them out. */
export const staticNgClassNames = (node: ClassAttributeHost): string[] => {
  const names: string[] = [];

  for (const { name, value } of node.attributes) {
    const isNgClass = name === STATIC_NG_CLASS;

    if (!isNgClass) continue;

    const words = value.split(WHITESPACE).filter(Boolean);

    names.push(...words);
  }

  return names;
};
