import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { ASTUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { SignalState } from '../common/signal-state.type.ts';
import { canGainSignal, constantOf } from './constant.util.ts';
import { newRequestOf } from './new-request.util.ts';
import { isClearlyUrl } from './url-input.util.ts';

type SourceCode = Readonly<TSESLint.SourceCode>;

const MERGE_ORDER: SignalState[] = ['present', 'unknown'];

/** One `signal` is enough, and one unclear part leaves the whole unclear. */
const mergedState = (states: SignalState[]): SignalState => {
  return MERGE_ORDER.find((state) => states.includes(state)) ?? 'missing';
};

const propertyState = (property: TSESTree.Property): SignalState => {
  const name = ASTUtils.getPropertyName(property);

  if (name === null) return 'unknown';

  return name === 'signal' ? 'present' : 'missing';
};

const isEmptyOptions = (value: TSESTree.Node): boolean => {
  if (value.type === TSESTree.AST_NODE_TYPES.Literal) return value.value === null;

  return ASTUtils.isIdentifier(value) && value.name === 'undefined';
};

/** Whether the options of `fetch` or `Request` hold a `signal`. */
const optionsState = (options: TSESTree.Node | undefined, sourceCode: SourceCode): SignalState => {
  if (options === undefined) return 'missing';

  const value = withoutTypeWrapper(options);
  const isEmpty = isEmptyOptions(value);

  if (isEmpty) return 'missing';

  if (value.type === TSESTree.AST_NODE_TYPES.ObjectExpression) {
    const memberState = (member: TSESTree.ObjectLiteralElement): SignalState => {
      if (member.type === TSESTree.AST_NODE_TYPES.Property) return propertyState(member);

      return optionsState(member.argument, sourceCode);
    };
    const states = value.properties.map(memberState);

    return mergedState(states);
  }

  if (value.type !== TSESTree.AST_NODE_TYPES.Identifier) return 'unknown';

  const constant = constantOf(value, sourceCode);

  if (constant === null) return 'unknown';

  const state = optionsState(constant.value, sourceCode);
  const canChange = canGainSignal(constant);

  return state === 'missing' && canChange ? 'unknown' : state;
};

/**
 * Whether the arguments of `fetch` or `Request` bring a `signal`, from the options or from a `Request`. Both take the same
 * arguments, and a copy of a `Request` keeps its signal.
 */
export const argumentsState = (list: TSESTree.CallExpressionArgument[], sourceCode: SourceCode): SignalState => {
  const [input, options] = list;
  const isUnclear = list.some(({ type }) => type === TSESTree.AST_NODE_TYPES.SpreadElement);

  if (input === undefined || isUnclear) return 'unknown';

  const ownState = optionsState(options, sourceCode);
  const newRequest = newRequestOf(input, sourceCode);

  if (newRequest !== null) {
    const requestState = argumentsState(newRequest.arguments, sourceCode);

    return mergedState([requestState, ownState]);
  }

  const isUrl = isClearlyUrl(input, sourceCode);
  const inputState = isUrl ? 'missing' : 'unknown';

  return mergedState([inputState, ownState]);
};
