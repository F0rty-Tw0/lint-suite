import { arrowFitsLineRule } from '@lint-suite/eslint-arrow-fits-line';
import { barrelLayersRule } from '@lint-suite/eslint-barrel-layers';
import { callResultNameRule } from '@lint-suite/eslint-call-result-name';
import { chainFitsLineRule } from '@lint-suite/eslint-chain-fits-line';
import { chainReceiverNameRule } from '@lint-suite/eslint-chain-receiver-name';
import { componentFolderRule } from '@lint-suite/eslint-component-folder';
import { explicitAccessibilityRule } from '@lint-suite/eslint-explicit-accessibility';
import { fileKindPlacementRule } from '@lint-suite/eslint-file-kind-placement';
import { layerPackagesRule } from '@lint-suite/eslint-layer-packages';
import { maxConditionOperandsRule } from '@lint-suite/eslint-max-condition-operands';
import { namedCallbackRule } from '@lint-suite/eslint-named-callback';
import { noActionInItRule } from '@lint-suite/eslint-no-action-in-it';
import { noCallInConditionRule } from '@lint-suite/eslint-no-call-in-condition';
import { noCommentedOutCodeRule } from '@lint-suite/eslint-no-commented-out-code';
import { noComponentTagQueryRule } from '@lint-suite/eslint-no-component-tag-query';
import { noGroupedConditionRule } from '@lint-suite/eslint-no-grouped-condition';
import { noInlineObjectTypesRule } from '@lint-suite/eslint-no-inline-object-types';
import { noInlineReturnObjectRule } from '@lint-suite/eslint-no-inline-return-object';
import { noInnerFunctionRule } from '@lint-suite/eslint-no-inner-function';
import { noNestedObjectValueRule } from '@lint-suite/eslint-no-nested-object-value';
import { noPublicWritableSignalRule } from '@lint-suite/eslint-no-public-writable-signal';
import { noSpreadExpressionRule } from '@lint-suite/eslint-no-spread-expression';
import { noWeakOptionalExpectRule } from '@lint-suite/eslint-no-weak-optional-expect';
import { oneLineGuardRule } from '@lint-suite/eslint-one-line-guard';
import { readonlyTypePropertiesRule } from '@lint-suite/eslint-readonly-type-properties';
import { specBesideModuleRule } from '@lint-suite/eslint-spec-beside-module';
import { ternaryBranchShapeRule } from '@lint-suite/eslint-ternary-branch-shape';
import { testFileShapeRule } from '@lint-suite/eslint-test-file-shape';
import { typePlacementRule } from '@lint-suite/eslint-type-placement';
import { utilPurityRule } from '@lint-suite/eslint-util-purity';
import type { ESLint } from 'eslint';

const meta = { name: 'local' };
const rules = {
  'arrow-fits-line': arrowFitsLineRule,
  'barrel-layers': barrelLayersRule,
  'call-result-name': callResultNameRule,
  'chain-fits-line': chainFitsLineRule,
  'chain-receiver-name': chainReceiverNameRule,
  'component-folder': componentFolderRule,
  'explicit-accessibility': explicitAccessibilityRule,
  'file-kind-placement': fileKindPlacementRule,
  'layer-packages': layerPackagesRule,
  'max-condition-operands': maxConditionOperandsRule,
  'named-callback': namedCallbackRule,
  'no-action-in-it': noActionInItRule,
  'no-call-in-condition': noCallInConditionRule,
  'no-commented-out-code': noCommentedOutCodeRule,
  'no-component-tag-query': noComponentTagQueryRule,
  'no-grouped-condition': noGroupedConditionRule,
  'no-inline-object-types': noInlineObjectTypesRule,
  'no-inline-return-object': noInlineReturnObjectRule,
  'no-inner-function': noInnerFunctionRule,
  'no-nested-object-value': noNestedObjectValueRule,
  'no-public-writable-signal': noPublicWritableSignalRule,
  'no-spread-expression': noSpreadExpressionRule,
  'no-weak-optional-expect': noWeakOptionalExpectRule,
  'one-line-guard': oneLineGuardRule,
  'readonly-type-properties': readonlyTypePropertiesRule,
  'spec-beside-module': specBesideModuleRule,
  'ternary-branch-shape': ternaryBranchShapeRule,
  'test-file-shape': testFileShapeRule,
  'type-placement': typePlacementRule,
  'util-purity': utilPurityRule
};
/**
 * The `local` JS plugin: lint-suite's own code-shape rules bundled into one plugin for oxlint's `jsPlugins`. The
 * `typescript`, `angular`, `vitest` and `boundaries` presets load it and set its rules as `local/<rule>`.
 *
 * Rules it provides:
 * - `arrow-fits-line`: an expression-bodied arrow's body must fit on one line; otherwise use a block with `return`.
 * - `barrel-layers`: the layer rules of `boundaries` also hold for the file behind a barrel.
 * - `call-result-name`: the result of a call gets a name before a property is read from it, and so does `inject()` before
 *   any use. A call without arguments passes, because without types it can be a signal read.
 * - `chain-fits-line`: each call in a member-call chain stays on one line; keep the chain together or name a step.
 * - `chain-receiver-name`: name an inline computed value before reading a property of it or chaining on it.
 * - `component-folder`: a component with files of its own has a folder of its own.
 * - `explicit-accessibility`: class members state `public`, `private` or `protected`.
 * - `file-kind-placement`: a file kind sits in its layer folder, `order.guard.ts` in `feature/` for example.
 * - `layer-packages`: app-wide services from npm, such as `Router` or `Store`, are imported only where they belong.
 * - `max-condition-operands`: limits the logical operands in an `if` condition (default 3).
 * - `named-callback`: an inline callback has at most one statement; a longer one gets a name above the call.
 * - `no-action-in-it`: an `it` or `test` block only asserts; the action runs before it. No preset sets it.
 * - `no-call-in-condition`: name the result of a non-predicate call before using it in an `if` condition; needs type
 *   information, so the `typescript` preset does not set it.
 * - `no-commented-out-code`: no comment that holds code; words, directives and JSDoc examples are fine.
 * - `no-component-tag-query`: no `querySelector` or `closest` with the tag of another component.
 * - `no-grouped-condition`: no mixed `&&` / `||` groups in an `if` or `const` condition; name the group.
 * - `no-inline-object-types`: object type literals only as the body of a named type alias.
 * - `no-inline-return-object`: name an object literal before returning it.
 * - `no-inner-function`: a named function inside another function moves out when it can.
 * - `no-nested-object-value`: name nested objects, arrays of objects, ternaries and call chains before using them as
 *   object property values.
 * - `no-public-writable-signal`: a service keeps its writable signals private.
 * - `no-spread-expression`: spread only a name or a member access, not an inline expression.
 * - `no-weak-optional-expect`: no `expect(a?.b)` with a matcher that also passes when `a` is missing.
 * - `one-line-guard`: a braced `if` with one `return`, `throw`, `continue` or `break` becomes a one-line guard when it
 *   fits.
 * - `readonly-type-properties`: primitive-valued type and interface properties must be `readonly`; arrays are written
 *   `T[]`, not `readonly T[]`.
 * - `spec-beside-module`: a spec stands beside each file with a class or a function in `domain-logic/` and `utils/`, and
 *   beside each other file that also decides something.
 * - `ternary-branch-shape`: each ternary branch is a name, literal or plain member access, not a computation.
 * - `test-file-shape`: stubs, mocks, fixtures and test utilities live in fixed paths; stub exports are typed
 *   `UPPER_SNAKE_CASE_STUB` constants and mock factories end in `Mock`.
 * - `type-placement`: exported types live in `.type.ts` files under `common/`; `.type.ts` files hold only types,
 *   `.const.ts` files only `const` declarations; internal `import type` statements target type modules.
 * - `util-purity`: files in `utils/` are named `*.util.ts` and stay pure: no I/O, ambient state, nondeterminism,
 *   side effects or module-level mutable state.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export default plugin;
