import type { Symbol, Type, TypeChecker } from 'typescript';

// `TypeFlags.Any` of TypeScript. Importing it would load TypeScript also for a linter that gives no types.
const ANY = 1;

// TypeScript names a property whose key is the unique symbol `SIGNAL` `__@SIGNAL@` with the id of the symbol.
const SIGNAL_KEY = '__@SIGNAL@';

const isSignalKey = ({ escapedName }: Symbol): boolean => {
  const name = String(escapedName);

  return name.startsWith(SIGNAL_KEY);
};

/** Whether a value of this type is an Angular signal, or its type does not say what it is: `any`, or not resolved. */
export const canBeSignal = (type: Type, checker: TypeChecker): boolean => {
  const present = checker.getNonNullableType(type);

  if (present.flags & ANY) return true;

  const properties = checker.getPropertiesOfType(present);

  return properties.some(isSignalKey);
};
