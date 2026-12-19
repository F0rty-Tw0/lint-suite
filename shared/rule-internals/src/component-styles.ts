import {
  ScriptTarget,
  createSourceFile,
  forEachChild,
  isArrayLiteralExpression,
  isStringLiteralLike
} from 'typescript';
import type { Expression, Node } from 'typescript';

import type { StyleLiteral } from './common/component-styles.type.ts';
import { decoratedMetadata, metadataValue } from './component-metadata.ts';

const COMPONENT_MARKER = '@Component';

const literalsOf = (value: Expression): StyleLiteral[] => {
  const single = [value];
  const elements = isArrayLiteralExpression(value) ? value.elements : single;
  const literals: StyleLiteral[] = [];

  for (const element of elements) {
    if (!isStringLiteralLike(element)) continue;

    const start = element.getStart() + 1;
    const end = element.getEnd() - 1;

    literals.push({ start, end });
  }

  return literals;
};

const styleLiterals = (node: Node): StyleLiteral[] => {
  const metadata = decoratedMetadata(node);

  if (metadata === null) return [];

  const styles = metadataValue(metadata, 'styles');

  if (styles === null) return [];

  return literalsOf(styles);
};

/** Finds every string literal in the `styles` of each `@Component` of a source text, in file order. */
export const componentStyleLiterals = (
  text: string,
  path: string
): StyleLiteral[] => {
  const found: StyleLiteral[] = [];
  const hasComponent = text.includes(COMPONENT_MARKER);

  if (!hasComponent) return found;

  const visit = (node: Node): void => {
    const literals = styleLiterals(node);

    found.push(...literals);
    forEachChild(node, visit);
  };

  const source = createSourceFile(path, text, ScriptTarget.Latest, true);

  forEachChild(source, visit);

  return found;
};
