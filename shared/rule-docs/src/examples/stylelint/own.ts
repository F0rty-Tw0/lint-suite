import type { RuleExample } from '../../common/rule-docs.type.ts';

const CARD_TEMPLATE = `<article class="card">
  <h2 class="card__title">Coffee</h2>
</article>
`;

export const STYLELINT_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'lint-suite/bem-pattern',
    summary:
      'Start every class and custom property in the styles of a component with the BEM block named after the file. In `card.component.scss` these are classes such as `.card`, `.card__title` and `.card--wide`, and custom properties such as `--card-gap`.',
    wrong: {
      'card.component.scss': `.card {
  --gap: 8px;

  padding: var(--gap);
}

.title {
  font-weight: bold;
}
`
    },
    right: {
      'card.component.scss': `.card {
  --card-gap: 8px;

  padding: var(--card-gap);
}

.card__title {
  font-weight: bold;
}
`
    },
    note: 'Change the class in the template too. Classes that start with `is-`, `has-`, `js-` or `qa-` are allowed, and so are custom properties that start with `--mdc` or `--sys`.'
  },
  {
    rule: 'lint-suite/no-commented-out-code',
    summary:
      'Delete styles instead of commenting them out. Version control keeps the old lines. A stylesheet with nothing but comments is reported too.',
    wrong: `.card {
  // padding: 8px;
  gap: 8px;
}
`,
    right: `.card {
  // The list around the card sets the padding.
  gap: 8px;
}
`,
    note: 'Words, Stylelint directives, license headers and SassDoc comments are allowed.'
  },
  {
    rule: 'lint-suite/no-unused-classes',
    summary: 'Delete styles for a class that no template of the stylesheet uses, or use the class in a template.',
    wrong: {
      'card.component.scss': `.card {
  padding: 8px;
}

.card__title {
  font-weight: bold;
}

.card__price {
  color: green;
}
`,
      'card.component.html': CARD_TEMPLATE
    },
    right: {
      'card.component.scss': `.card {
  padding: 8px;
}

.card__title {
  font-weight: bold;
}
`,
      'card.component.html': CARD_TEMPLATE
    },
    note: 'Nothing is reported when a template builds its class names in a way the rule cannot read, such as `[ngClass]="classes"`.'
  }
];
