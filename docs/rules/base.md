# Base

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->

This preset checks JavaScript and TypeScript files: `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts` and `.mts`.

- [From @stylistic `recommended`](#from-stylistic-recommended)

## From @stylistic `recommended`

### `@stylistic/arrow-parens`

Leave out the parentheses around a single untyped parameter when the arrow function returns an expression. Keep them when the body is a block with braces.

**Error**

**Options**

```json
[
  "as-needed",
  {
    "requireForBlockBody": true
  }
]
```

**Wrong**

```ts
const names = products.map((product) => product.name)

products.forEach(product => {
  ship(product)
})
```

**Right**

```ts
const names = products.map(product => product.name)

products.forEach((product) => {
  ship(product)
})
```

A parameter with a type, such as `(product: Product) => product.name`, always needs its parentheses.

[Rule documentation](https://eslint.style/rules/arrow-parens)

### `@stylistic/arrow-spacing`

Put a space before and after `=>`.

**Error**

**Wrong**

```ts
const addTax = (price: number)=>price * 1.2
```

**Right**

```ts
const addTax = (price: number) => price * 1.2
```

[Rule documentation](https://eslint.style/rules/arrow-spacing)

### `@stylistic/block-spacing`

Put a space after `{` and before `}` when a block is on one line.

**Error**

**Wrong**

```ts
class Cart {
  items: Product[] = []
  clear() {this.items = []}
}
```

**Right**

```ts
class Cart {
  items: Product[] = []
  clear() { this.items = [] }
}
```

[Rule documentation](https://eslint.style/rules/block-spacing)

### `@stylistic/brace-style`

Put `else`, `catch` and `finally` on a new line, not behind the closing brace.

**Error**

**Options**

```json
[
  "stroustrup",
  {
    "allowSingleLine": true
  }
]
```

**Wrong**

```ts
if (isPaid) {
  ship(order)
} else {
  remind(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
else {
  remind(order)
}
```

[Rule documentation](https://eslint.style/rules/brace-style)

### `@stylistic/comma-dangle`

Do not put a comma after the last item.

**Error**

**Wrong**

```ts
const product = {
  name: 'Mug',
  price: 12,
}
```

**Right**

```ts
const product = {
  name: 'Mug',
  price: 12
}
```

[Rule documentation](https://eslint.style/rules/comma-dangle)

### `@stylistic/comma-spacing`

Put a space after a comma and none before it.

**Error**

**Wrong**

```ts
const sizes = ['S' ,'M','L']
```

**Right**

```ts
const sizes = ['S', 'M', 'L']
```

[Rule documentation](https://eslint.style/rules/comma-spacing)

### `@stylistic/comma-style`

Put the comma at the end of the line, not at the start of the next one.

**Error**

**Wrong**

```ts
const product = {
  name: 'Mug'
  , price: 12
}
```

**Right**

```ts
const product = {
  name: 'Mug',
  price: 12
}
```

[Rule documentation](https://eslint.style/rules/comma-style)

### `@stylistic/computed-property-spacing`

Do not put spaces inside the square brackets of a property.

**Error**

**Wrong**

```ts
const price = prices[ size ]
```

**Right**

```ts
const price = prices[size]
```

[Rule documentation](https://eslint.style/rules/computed-property-spacing)

### `@stylistic/dot-location`

When a chain continues on a new line, start that line with the dot.

**Error**

**Wrong**

```ts
const names = products.
  filter(isAvailable).
  map(getName)
```

**Right**

```ts
const names = products
  .filter(isAvailable)
  .map(getName)
```

[Rule documentation](https://eslint.style/rules/dot-location)

### `@stylistic/eol-last`

End every file with a line break.

**Error**

**Wrong**

```ts
export const shopName = 'Mugs'
```

**Right**

```ts
export const shopName = 'Mugs'
```

Both sides look the same here. In Wrong the file ends right after the last quote, in Right a line break follows it.

[Rule documentation](https://eslint.style/rules/eol-last)

### `@stylistic/generator-star-spacing`

In a generator function, put the `*` right after `function` and a space after it.

**Error**

**Options**

```json
[
  {
    "before": false,
    "after": true
  }
]
```

**Wrong**

```ts
function *pageNumbers() {
  yield 1
}
```

**Right**

```ts
function* pageNumbers() {
  yield 1
}
```

[Rule documentation](https://eslint.style/rules/generator-star-spacing)

### `@stylistic/indent`

Indent each level with two spaces, also `case` inside `switch`.

**Error**

**Options**

```json
[
  2,
  {
    "SwitchCase": 1,
    "VariableDeclarator": 1,
    "outerIIFEBody": 1,
    "assignmentOperator": 1,
    "FunctionDeclaration": {
      "parameters": 1,
      "body": 1,
      "returnType": 1
    },
    "FunctionExpression": {
      "parameters": 1,
      "body": 1,
      "returnType": 1
    },
    "StaticBlock": {
      "body": 1
    },
    "CallExpression": {
      "arguments": 1
    },
    "MemberExpression": 1,
    "ArrayExpression": 1,
    "ObjectExpression": 1,
    "ImportDeclaration": 1,
    "flatTernaryExpressions": false,
    "offsetTernaryExpressions": true,
    "ignoredNodes": [
      "TSTypeParameterInstantiation",
      "FunctionExpression > .params > :matches(Decorator, :not(:first-child))"
    ],
    "ignoreComments": false,
    "tabLength": 4
  }
]
```

**Wrong**

```ts
function shippingCost(country: string) {
    switch (country) {
    case 'DE':
        return 5
    default:
        return 15
    }
}
```

**Right**

```ts
function shippingCost(country: string) {
  switch (country) {
    case 'DE':
      return 5
    default:
      return 15
  }
}
```

[Rule documentation](https://eslint.style/rules/indent)

### `@stylistic/indent-binary-ops`

When an expression with operators such as `&&` or `+` runs over several lines, indent the lines after the first by two spaces and keep them in line with each other.

**Error**

**Wrong**

```ts
const canOrder = hasAddress
  && hasPayment
    && isInStock
```

**Right**

```ts
const canOrder = hasAddress
  && hasPayment
  && isInStock
```

[Rule documentation](https://eslint.style/rules/indent-binary-ops)

### `@stylistic/jsx-closing-bracket-location`

When the props of a JSX tag are on several lines, put the closing `>` or `/>` on its own line, in line with the start of the tag.

**Error**

**Wrong**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug" />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-closing-bracket-location)

### `@stylistic/jsx-closing-tag-location`

When a JSX element runs over several lines, put the closing tag on its own line, in line with the opening tag.

**Error**

**Wrong**

`product.js`

```js
const message = (
  <p>
    Sold out
    </p>
)
```

**Right**

`product.js`

```js
const message = (
  <p>
    Sold out
  </p>
)
```

[Rule documentation](https://eslint.style/rules/jsx-closing-tag-location)

### `@stylistic/jsx-curly-brace-presence`

Write plain text in JSX without curly braces. Put curly braces around an element that is passed as a prop.

**Error**

**Options**

```json
[
  {
    "props": "never",
    "children": "never",
    "propElementValues": "always"
  }
]
```

**Wrong**

`product.js`

```js
const label = <p className={'price'}>{'Sold out'}</p>
const button = <Button icon=<Star /> />
```

**Right**

`product.js`

```js
const label = <p className="price">Sold out</p>
const button = <Button icon={<Star />} />
```

[Rule documentation](https://eslint.style/rules/jsx-curly-brace-presence)

### `@stylistic/jsx-curly-newline`

In JSX, put a line break after `{` and before `}`, or at neither of them.

**Error**

**Wrong**

`product.js`

```js
const label = (
  <p>
    {price
    }
  </p>
)
```

**Right**

`product.js`

```js
const label = (
  <p>
    {price}
  </p>
)
```

[Rule documentation](https://eslint.style/rules/jsx-curly-newline)

### `@stylistic/jsx-curly-spacing`

Do not put spaces inside curly braces in JSX.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

`product.js`

```js
const photo = <img src={ url } />
```

**Right**

`product.js`

```js
const photo = <img src={url} />
```

[Rule documentation](https://eslint.style/rules/jsx-curly-spacing)

### `@stylistic/jsx-equals-spacing`

Do not put spaces around the `=` of a JSX prop.

**Error**

**Wrong**

`product.js`

```js
const photo = <img src = {url} />
```

**Right**

`product.js`

```js
const photo = <img src={url} />
```

[Rule documentation](https://eslint.style/rules/jsx-equals-spacing)

### `@stylistic/jsx-first-prop-new-line`

When a JSX tag with several props runs over more than one line, put the first prop on a new line too.

**Error**

**Wrong**

`product.js`

```js
const photo = (
  <img src={url}
    alt="Mug"
  />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-first-prop-new-line)

### `@stylistic/jsx-function-call-newline`

When a JSX element passed to a function runs over several lines, put a line break before and after it.

**Error**

**Wrong**

`product.js`

```js
render(<Cart>
  <Total />
</Cart>)
```

**Right**

`product.js`

```js
render(
  <Cart>
    <Total />
  </Cart>
)
```

[Rule documentation](https://eslint.style/rules/jsx-function-call-newline)

### `@stylistic/jsx-indent-props`

Indent JSX props on their own lines by two spaces from the start of the tag.

**Error**

**Options**

```json
[
  2
]
```

**Wrong**

`product.js`

```js
const photo = (
  <img
      src={url}
      alt="Mug"
  />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-indent-props)

### `@stylistic/jsx-max-props-per-line`

When a JSX tag runs over several lines, put each prop on its own line.

**Error**

**Options**

```json
[
  {
    "maximum": 1,
    "when": "multiline"
  }
]
```

**Wrong**

`product.js`

```js
const photo = (
  <img
    src={url} alt="Mug"
  />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-max-props-per-line)

### `@stylistic/jsx-one-expression-per-line`

Put each JSX element or expression on its own line. A single child may stay on the line of its parent.

**Error**

**Options**

```json
[
  {
    "allow": "single-child"
  }
]
```

**Wrong**

`product.js`

```js
const total = (
  <p>
    <b>Total</b> {price}
  </p>
)
```

**Right**

`product.js`

```js
const total = (
  <p>
    <b>Total</b>
    {' '}
    {price}
  </p>
)
```

`{' '}` keeps the space between the two, because JSX drops line breaks.

[Rule documentation](https://eslint.style/rules/jsx-one-expression-per-line)

### `@stylistic/jsx-quotes`

Put JSX prop values in double quotes.

**Error**

**Wrong**

`product.js`

```js
const photo = <img alt='Mug' />
```

**Right**

`product.js`

```js
const photo = <img alt="Mug" />
```

[Rule documentation](https://eslint.style/rules/jsx-quotes)

### `@stylistic/jsx-tag-spacing`

Put a space before `/>` in a JSX tag, and no other spaces next to `<`, `>` or `</`.

**Error**

**Options**

```json
[
  {
    "closingSlash": "never",
    "beforeSelfClosing": "always",
    "afterOpening": "never",
    "beforeClosing": "never"
  }
]
```

**Wrong**

`product.js`

```js
const photo = <img alt="Mug"/>
const label = <p >Sold out</p>
```

**Right**

`product.js`

```js
const photo = <img alt="Mug" />
const label = <p>Sold out</p>
```

[Rule documentation](https://eslint.style/rules/jsx-tag-spacing)

### `@stylistic/jsx-wrap-multilines`

Put parentheses around JSX that runs over several lines, with a line break after `(` and before `)`.

**Error**

**Options**

```json
[
  {
    "declaration": "parens-new-line",
    "assignment": "parens-new-line",
    "return": "parens-new-line",
    "arrow": "parens-new-line",
    "condition": "parens-new-line",
    "logical": "parens-new-line",
    "prop": "parens-new-line",
    "propertyValue": "parens-new-line"
  }
]
```

**Wrong**

`product.js`

```js
const message = <p>
  Sold out
</p>
```

**Right**

`product.js`

```js
const message = (
  <p>
    Sold out
  </p>
)
```

[Rule documentation](https://eslint.style/rules/jsx-wrap-multilines)

### `@stylistic/key-spacing`

Put a space after the colon of a property and none before it.

**Error**

**Options**

```json
[
  {
    "afterColon": true,
    "beforeColon": false
  }
]
```

**Wrong**

```ts
const product = { name:'Mug', price : 12 }
```

**Right**

```ts
const product = { name: 'Mug', price: 12 }
```

[Rule documentation](https://eslint.style/rules/key-spacing)

### `@stylistic/keyword-spacing`

Put a space before and after keywords such as `if`, `else` and `return`.

**Error**

**Wrong**

```ts
if(isPaid) ship(order)
```

**Right**

```ts
if (isPaid) ship(order)
```

[Rule documentation](https://eslint.style/rules/keyword-spacing)

### `@stylistic/lines-between-class-members`

Put an empty line after each class member that takes more than one line.

**Error**

**Options**

```json
[
  "always",
  {
    "exceptAfterOverload": true,
    "exceptAfterSingleLine": true
  }
]
```

**Wrong**

```ts
class Cart {
  items: Product[] = []
  add(product: Product) {
    this.items.push(product)
  }
  clear() {
    this.items = []
  }
}
```

**Right**

```ts
class Cart {
  items: Product[] = []
  add(product: Product) {
    this.items.push(product)
  }

  clear() {
    this.items = []
  }
}
```

No empty line is needed after a member on one line, such as `items`.

[Rule documentation](https://eslint.style/rules/lines-between-class-members)

### `@stylistic/list-style`

Put spaces inside the braces of objects and none inside square brackets or parentheses. If the first item starts on a new line, put every item and the closing bracket on a new line too.

**Error**

**Wrong**

```ts
const product = {name: 'Mug', price: 12}
const sizes = [ 'S', 'M' ]
const colors = [
  'red', 'blue']
```

**Right**

```ts
const product = { name: 'Mug', price: 12 }
const sizes = ['S', 'M']
const colors = [
  'red',
  'blue'
]
```

[Rule documentation](https://eslint.style/rules/list-style)

### `@stylistic/max-statements-per-line`

Write each statement on its own line.

**Error**

**Wrong**

```ts
pay(order); ship(order)
```

**Right**

```ts
pay(order)
ship(order)
```

[Rule documentation](https://eslint.style/rules/max-statements-per-line)

### `@stylistic/member-delimiter-style`

In a type or interface, write no `;` or `,` after members on their own lines. Separate members on one line with commas.

**Error**

**Options**

```json
[
  {
    "multiline": {
      "delimiter": "none",
      "requireLast": false
    },
    "singleline": {
      "delimiter": "comma",
      "requireLast": false
    },
    "multilineDetection": "brackets",
    "overrides": {
      "interface": {
        "multiline": {
          "delimiter": "none",
          "requireLast": false
        }
      }
    }
  }
]
```

**Wrong**

```ts
type Product = {
  name: string;
  price: number;
}

type Size = { width: number; height: number }
```

**Right**

```ts
type Product = {
  name: string
  price: number
}

type Size = { width: number, height: number }
```

[Rule documentation](https://eslint.style/rules/member-delimiter-style)

### `@stylistic/multiline-ternary`

When a ternary runs over several lines, start a new line before both `?` and `:`.

**Error**

**Options**

```json
[
  "always-multiline"
]
```

**Wrong**

```ts
const label = isPaid ? 'Paid'
  : 'Open'
```

**Right**

```ts
const label = isPaid
  ? 'Paid'
  : 'Open'
```

[Rule documentation](https://eslint.style/rules/multiline-ternary)

### `@stylistic/new-parens`

Write parentheses after the class name in `new`, also without arguments.

**Error**

**Wrong**

```ts
const createdAt = new Date
```

**Right**

```ts
const createdAt = new Date()
```

[Rule documentation](https://eslint.style/rules/new-parens)

### `@stylistic/no-extra-parens`

Do not wrap a function in parentheses when they change nothing. Parentheses around other expressions are not checked.

**Error**

**Options**

```json
[
  "functions"
]
```

**Wrong**

```ts
const addTax = ((price: number) => price * 1.2)
```

**Right**

```ts
const addTax = (price: number) => price * 1.2
```

[Rule documentation](https://eslint.style/rules/no-extra-parens)

### `@stylistic/no-floating-decimal`

Write a digit before and after the decimal point.

**Error**

**Wrong**

```ts
const discount = .5
const price = 12.
```

**Right**

```ts
const discount = 0.5
const price = 12.0
```

[Rule documentation](https://eslint.style/rules/no-floating-decimal)

### `@stylistic/no-mixed-operators`

Use parentheses when an expression mixes `&&` with `||`, so the order is clear. The same goes for mixed comparisons, and for `in` with `instanceof`.

**Error**

**Options**

```json
[
  {
    "groups": [
      [
        "==",
        "!=",
        "===",
        "!==",
        ">",
        ">=",
        "<",
        "<="
      ],
      [
        "&&",
        "||"
      ],
      [
        "in",
        "instanceof"
      ]
    ],
    "allowSamePrecedence": true
  }
]
```

**Wrong**

```ts
const isFree = isMember || hasCoupon && total > 50
```

**Right**

```ts
const isFree = isMember || (hasCoupon && total > 50)
```

[Rule documentation](https://eslint.style/rules/no-mixed-operators)

### `@stylistic/no-mixed-spaces-and-tabs`

Do not mix spaces and tabs in the indentation of a line.

**Error**

**Wrong**

```ts
if (isPaid) {
  	ship(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

In Wrong the second line starts with two spaces and a tab, in Right with two spaces.

[Rule documentation](https://eslint.style/rules/no-mixed-spaces-and-tabs)

### `@stylistic/no-multi-spaces`

Use one space between words and symbols, also before a comment at the end of a line. Do not line up values with extra spaces.

**Error**

**Wrong**

```ts
const name     = 'Mug'
const currency = 'EUR'
```

**Right**

```ts
const name = 'Mug'
const currency = 'EUR'
```

[Rule documentation](https://eslint.style/rules/no-multi-spaces)

### `@stylistic/no-multiple-empty-lines`

Use at most one empty line in a row, and none at the start or end of a file.

**Error**

**Options**

```json
[
  {
    "max": 1,
    "maxBOF": 0,
    "maxEOF": 0
  }
]
```

**Wrong**

```ts
pay(order)


ship(order)
```

**Right**

```ts
pay(order)

ship(order)
```

[Rule documentation](https://eslint.style/rules/no-multiple-empty-lines)

### `@stylistic/no-tabs`

Do not use tab characters, not even for indentation. Use spaces.

**Error**

**Wrong**

```ts
if (isPaid) {
	ship(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

In Wrong the second line starts with a tab, in Right with two spaces.

[Rule documentation](https://eslint.style/rules/no-tabs)

### `@stylistic/no-trailing-spaces`

Do not leave spaces or tabs at the end of a line, also not on empty lines or in comments.

**Error**

**Wrong**

```ts
const name = 'Mug'  
const price = 12
```

**Right**

```ts
const name = 'Mug'
const price = 12
```

Both sides look the same here. In Wrong the first line ends with two spaces.

[Rule documentation](https://eslint.style/rules/no-trailing-spaces)

### `@stylistic/no-whitespace-before-property`

Do not put a space around the dot of a property, or before its square bracket.

**Error**

**Wrong**

```ts
const name = product. name
const price = prices [size]
```

**Right**

```ts
const name = product.name
const price = prices[size]
```

[Rule documentation](https://eslint.style/rules/no-whitespace-before-property)

### `@stylistic/operator-linebreak`

When an expression continues on a new line, start that line with the operator.

**Error**

**Options**

```json
[
  "before"
]
```

**Wrong**

```ts
const total = price +
  shipping
```

**Right**

```ts
const total = price
  + shipping
```

[Rule documentation](https://eslint.style/rules/operator-linebreak)

### `@stylistic/padded-blocks`

Do not put an empty line at the start or end of a block, class or `switch`.

**Error**

**Options**

```json
[
  {
    "blocks": "never",
    "classes": "never",
    "switches": "never"
  },
  {
    "allowSingleLineBlocks": false
  }
]
```

**Wrong**

```ts
if (isPaid) {

  ship(order)

}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

[Rule documentation](https://eslint.style/rules/padded-blocks)

### `@stylistic/quote-props`

Write property names without quotes. If one name in an object needs quotes, put quotes around all of them.

**Error**

**Options**

```json
[
  "consistent-as-needed"
]
```

**Wrong**

```ts
const product = { 'name': 'Mug', 'price': 12 }

const headers = {
  accept: 'text/html',
  'content-type': 'application/json'
}
```

**Right**

```ts
const product = { name: 'Mug', price: 12 }

const headers = {
  'accept': 'text/html',
  'content-type': 'application/json'
}
```

[Rule documentation](https://eslint.style/rules/quote-props)

### `@stylistic/quotes`

Put strings in single quotes, also when the text contains one. Backticks are allowed.

**Error**

**Options**

```json
[
  "single",
  {
    "allowTemplateLiterals": "always",
    "avoidEscape": false,
    "ignoreStringLiterals": false
  }
]
```

**Wrong**

```ts
const name = "Mug"
const message = "It's sold out"
```

**Right**

```ts
const name = 'Mug'
const message = 'It\'s sold out'
```

[Rule documentation](https://eslint.style/rules/quotes)

### `@stylistic/rest-spread-spacing`

Do not put a space after `...`.

**Error**

**Wrong**

```ts
const sizes = [... defaultSizes, 'XL']
```

**Right**

```ts
const sizes = [...defaultSizes, 'XL']
```

[Rule documentation](https://eslint.style/rules/rest-spread-spacing)

### `@stylistic/semi`

Do not end statements with a semicolon.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```ts
const name = 'Mug';
const price = 12;
```

**Right**

```ts
const name = 'Mug'
const price = 12
```

[Rule documentation](https://eslint.style/rules/semi)

### `@stylistic/semi-spacing`

Put a space after a semicolon and none before it, such as in a `for` loop.

**Error**

**Wrong**

```ts
for (let page = 1 ;page <= 3;page++) {
  load(page)
}
```

**Right**

```ts
for (let page = 1; page <= 3; page++) {
  load(page)
}
```

[Rule documentation](https://eslint.style/rules/semi-spacing)

### `@stylistic/space-before-blocks`

Put a space before the opening `{` of a block.

**Error**

**Wrong**

```ts
if (isPaid){
  ship(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

[Rule documentation](https://eslint.style/rules/space-before-blocks)

### `@stylistic/space-before-function-paren`

Put no space between the name of a function and its parentheses. Put one after `function` without a name, and after `async` in an arrow function.

**Error**

**Options**

```json
[
  {
    "anonymous": "always",
    "asyncArrow": "always",
    "named": "never"
  }
]
```

**Wrong**

```ts
function getTotal (price: number) {
  return price + shipping
}

const loadCart = async() => fetch('/cart')
```

**Right**

```ts
function getTotal(price: number) {
  return price + shipping
}

const loadCart = async () => fetch('/cart')
```

[Rule documentation](https://eslint.style/rules/space-before-function-paren)

### `@stylistic/space-in-parens`

Do not put spaces inside parentheses.

**Error**

**Wrong**

```ts
ship( order )
```

**Right**

```ts
ship(order)
```

[Rule documentation](https://eslint.style/rules/space-in-parens)

### `@stylistic/space-infix-ops`

Put a space on both sides of operators such as `+`, `=` and `===`.

**Error**

**Wrong**

```ts
const total = price+shipping
```

**Right**

```ts
const total = price + shipping
```

[Rule documentation](https://eslint.style/rules/space-infix-ops)

### `@stylistic/space-unary-ops`

Do not put a space between a value and `!`, `-`, `++` or `--`. Put one after word operators such as `typeof`.

**Error**

**Wrong**

```ts
const isOpen = ! isPaid
const kind = typeof(order)
```

**Right**

```ts
const isOpen = !isPaid
const kind = typeof order
```

[Rule documentation](https://eslint.style/rules/space-unary-ops)

### `@stylistic/spaced-comment`

Put a space after `//` and `/*`, and before `*/`.

**Error**

**Options**

```json
[
  "always",
  {
    "block": {
      "balanced": true,
      "exceptions": [
        "*"
      ],
      "markers": [
        "!"
      ]
    },
    "line": {
      "exceptions": [
        "/",
        "#"
      ],
      "markers": [
        "/"
      ]
    }
  }
]
```

**Wrong**

```ts
//Prices include tax
/*Set by the shop*/
const price = 12
```

**Right**

```ts
// Prices include tax
/* Set by the shop */
const price = 12
```

[Rule documentation](https://eslint.style/rules/spaced-comment)

### `@stylistic/template-curly-spacing`

Do not put spaces inside `${}` in a template string.

**Error**

**Wrong**

```ts
const title = `Buy ${ name }`
```

**Right**

```ts
const title = `Buy ${name}`
```

[Rule documentation](https://eslint.style/rules/template-curly-spacing)

### `@stylistic/template-tag-spacing`

Do not put a space between a template tag and its backtick.

**Error**

**Wrong**

```ts
const title = html `<h1>Mugs</h1>`
```

**Right**

```ts
const title = html`<h1>Mugs</h1>`
```

[Rule documentation](https://eslint.style/rules/template-tag-spacing)

### `@stylistic/type-annotation-spacing`

Put a space after the colon of a type and none before it.

**Error**

**Wrong**

```ts
const price:number = 12

type GetPrice = (name : string) => number
```

**Right**

```ts
const price: number = 12

type GetPrice = (name: string) => number
```

[Rule documentation](https://eslint.style/rules/type-annotation-spacing)

### `@stylistic/type-generic-spacing`

Do not put spaces before or inside the angle brackets of a generic type.

**Error**

**Wrong**

```ts
const prices: Map < string, number > = new Map()
```

**Right**

```ts
const prices: Map<string, number> = new Map()
```

[Rule documentation](https://eslint.style/rules/type-generic-spacing)

### `@stylistic/type-named-tuple-spacing`

In a tuple type with names, put a space after each colon and none before it.

**Error**

**Wrong**

```ts
type Size = [width:number, height :number]
```

**Right**

```ts
type Size = [width: number, height: number]
```

[Rule documentation](https://eslint.style/rules/type-named-tuple-spacing)

### `@stylistic/wrap-iife`

Put parentheses around a function that is called right where it is written.

**Error**

**Options**

```json
[
  "any",
  {
    "functionPrototypeMethods": true
  }
]
```

**Wrong**

```ts
const total = function () {
  return price + shipping
}()
```

**Right**

```ts
const total = (function () {
  return price + shipping
})()
```

[Rule documentation](https://eslint.style/rules/wrap-iife)

### `@stylistic/yield-star-spacing`

Put the `*` right after `yield` and a space after it.

**Error**

**Options**

```json
[
  {
    "after": true,
    "before": false
  }
]
```

**Wrong**

```ts
function* allPages() {
  yield *firstPages()
}
```

**Right**

```ts
function* allPages() {
  yield* firstPages()
}
```

[Rule documentation](https://eslint.style/rules/yield-star-spacing)
