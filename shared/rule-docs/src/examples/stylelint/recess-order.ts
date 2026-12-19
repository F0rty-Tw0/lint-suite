import type { RuleExample } from '../../common/rule-docs.type.ts';

export const STYLELINT_RECESS_ORDER_EXAMPLES: RuleExample[] = [
  {
    rule: 'order/properties-order',
    summary:
      'Write the properties of a rule in a fixed order: first position, then layout and size, then fonts and text, then backgrounds and borders.',
    wrong: `.badge {
  color: white;
  font-size: 12px;
  padding: 4px;
  display: flex;
  top: 0;
  position: absolute;
}
`,
    right: `.badge {
  position: absolute;
  top: 0;
  display: flex;
  padding: 4px;
  font-size: 12px;
  color: white;
}
`,
    note: 'You do not have to learn the order: `stylelint --fix` sorts the properties.'
  }
];
