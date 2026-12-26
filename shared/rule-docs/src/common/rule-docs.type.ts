import type { Linter } from 'eslint';
import type { Config } from 'stylelint';

export type PageId =
  | 'base'
  | 'javascript'
  | 'typescript'
  | 'angular'
  | 'angular-template'
  | 'rxjs'
  | 'vitest'
  | 'playwright'
  | 'fastify'
  | 'json'
  | 'storybook'
  | 'boundaries'
  | 'stylelint';

export type SampleFile = {
  readonly name: string;
  /** How a page names the files this sample stands for. */
  readonly label: string;
};

export type ExtendedConfig = {
  readonly title: string;
  readonly rules: ReadonlySet<string>;
};

type EslintPreset = {
  readonly linter: 'eslint';
  readonly config: Linter.Config[];
};

type StylelintPreset = {
  readonly linter: 'stylelint';
  readonly config: Config;
};

export type PagePreset = EslintPreset | StylelintPreset;

export type RulePage = {
  readonly id: PageId;
  readonly title: string;
  readonly intro: string;
  readonly preset: PagePreset;
  /** Rule to the repo path of the file that sets its options. The page links to it and prints no options. */
  readonly longOptionSources: Readonly<Record<string, string>>;
  readonly samples: SampleFile[];
  readonly extended: () => Promise<ExtendedConfig[]>;
};

export type RuleSetting = {
  readonly severity: 'error' | 'warning';
  readonly options: unknown[];
};

export type SampleSetting = {
  readonly label: string;
  /** `null` when the rule is off. */
  readonly setting: RuleSetting | null;
};

export type ActiveRule = {
  readonly rule: string;
  readonly setting: RuleSetting;
  /** Samples that differ from `setting`. */
  readonly others: SampleSetting[];
  readonly onlyIn: string | null;
  /** `null` when no extended config turns the rule on. */
  readonly section: string | null;
  readonly hasDefaultOptions: boolean;
  readonly description: string | null;
  readonly url: string;
};

export type OwnedRule = {
  readonly active: ActiveRule;
  /** The first page that turns the rule on; it has the full entry. */
  readonly owner: RulePage;
};

export type PageRules = {
  readonly page: RulePage;
  readonly rules: OwnedRule[];
  readonly extendedTitles: string[];
};

export type RuleDetails = Pick<ActiveRule, 'hasDefaultOptions' | 'description' | 'url'>;

export type SampleRules = {
  readonly label: string;
  /** `null` when the preset sets the rule to off; a rule it never sets is absent. */
  readonly settings: ReadonlyMap<string, RuleSetting | null>;
};

export type PresetReading = {
  readonly samples: SampleRules[];
  readonly detailsOf: (rule: string, setting: RuleSetting) => RuleDetails;
};

export type ExampleFiles = Readonly<Record<string, string>>;

export type RuleExample = {
  /** Full ID, such as `@angular-eslint/prefer-signals`. */
  readonly rule: string;
  readonly summary?: string;
  readonly wrong: string | ExampleFiles;
  readonly right: string | ExampleFiles;
  readonly note?: string;
  readonly untested?: string;
};

/** ESLint and Stylelint share some rule names, so each linter has its own list. */
export type RuleExamples = Readonly<Record<PagePreset['linter'], RuleExample[]>>;

export type PageEntry = {
  readonly rule: string;
  readonly section: ActiveRule['section'];
  readonly text: string;
};

export type ExampleSide = 'wrong' | 'right';

export type LintMessage = {
  /** `null` when the message belongs to no rule. */
  readonly rule: string | null;
  readonly text: string;
  readonly isParseError: boolean;
};

export type LintedFile = {
  /** Relative to the folder the linter ran in. */
  readonly path: string;
  readonly messages: LintMessage[];
};

export type ExampleReport = {
  readonly rule: string;
  readonly side: ExampleSide;
  /** Messages of the example's own rule, over all its files. */
  readonly ownReports: number;
  readonly hasParseError: boolean;
  /** Each message as `<rule>: <text>`. */
  readonly messages: string[];
};
