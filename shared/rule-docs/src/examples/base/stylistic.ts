import type { RuleExample } from '../../common/rule-docs.type.ts';

export const BASE_STYLISTIC_EXAMPLES: RuleExample[] = [
  {
    rule: '@stylistic/arrow-parens',
    summary:
      'Leave out the parentheses around a single untyped parameter when the arrow function returns an expression. Keep them when the body is a block with braces.',
    wrong: `const names = products.map((product) => product.name)

products.forEach(product => {
  ship(product)
})
`,
    right: `const names = products.map(product => product.name)

products.forEach((product) => {
  ship(product)
})
`,
    note: 'A parameter with a type, such as `(product: Product) => product.name`, always needs its parentheses.'
  },
  {
    rule: '@stylistic/arrow-spacing',
    summary: 'Put a space before and after `=>`.',
    wrong: `const addTax = (price: number)=>price * 1.2
`,
    right: `const addTax = (price: number) => price * 1.2
`
  },
  {
    rule: '@stylistic/block-spacing',
    summary:
      'Put a space after `{` and before `}` when a block is on one line.',
    wrong: `class Cart {
  items: Product[] = []
  clear() {this.items = []}
}
`,
    right: `class Cart {
  items: Product[] = []
  clear() { this.items = [] }
}
`
  },
  {
    rule: '@stylistic/brace-style',
    summary:
      'Put `else`, `catch` and `finally` on a new line, not behind the closing brace.',
    wrong: `if (isPaid) {
  ship(order)
} else {
  remind(order)
}
`,
    right: `if (isPaid) {
  ship(order)
}
else {
  remind(order)
}
`
  },
  {
    rule: '@stylistic/comma-dangle',
    summary: 'Do not put a comma after the last item.',
    wrong: `const product = {
  name: 'Mug',
  price: 12,
}
`,
    right: `const product = {
  name: 'Mug',
  price: 12
}
`
  },
  {
    rule: '@stylistic/comma-spacing',
    summary: 'Put a space after a comma and none before it.',
    wrong: `const sizes = ['S' ,'M','L']
`,
    right: `const sizes = ['S', 'M', 'L']
`
  },
  {
    rule: '@stylistic/comma-style',
    summary:
      'Put the comma at the end of the line, not at the start of the next one.',
    wrong: `const product = {
  name: 'Mug'
  , price: 12
}
`,
    right: `const product = {
  name: 'Mug',
  price: 12
}
`
  },
  {
    rule: '@stylistic/computed-property-spacing',
    summary: 'Do not put spaces inside the square brackets of a property.',
    wrong: `const price = prices[ size ]
`,
    right: `const price = prices[size]
`
  },
  {
    rule: '@stylistic/dot-location',
    summary:
      'When a chain continues on a new line, start that line with the dot.',
    wrong: `const names = products.
  filter(isAvailable).
  map(getName)
`,
    right: `const names = products
  .filter(isAvailable)
  .map(getName)
`
  },
  {
    rule: '@stylistic/eol-last',
    summary: 'End every file with a line break.',
    wrong: `export const shopName = 'Mugs'`,
    right: `export const shopName = 'Mugs'
`,
    note: 'Both sides look the same here. In Wrong the file ends right after the last quote, in Right a line break follows it.'
  },
  {
    rule: '@stylistic/generator-star-spacing',
    summary:
      'In a generator function, put the `*` right after `function` and a space after it.',
    wrong: `function *pageNumbers() {
  yield 1
}
`,
    right: `function* pageNumbers() {
  yield 1
}
`
  },
  {
    rule: '@stylistic/indent',
    summary: 'Indent each level with two spaces, also `case` inside `switch`.',
    wrong: `function shippingCost(country: string) {
    switch (country) {
    case 'DE':
        return 5
    default:
        return 15
    }
}
`,
    right: `function shippingCost(country: string) {
  switch (country) {
    case 'DE':
      return 5
    default:
      return 15
  }
}
`
  },
  {
    rule: '@stylistic/indent-binary-ops',
    summary:
      'When an expression with operators such as `&&` or `+` runs over several lines, indent the lines after the first by two spaces and keep them in line with each other.',
    wrong: `const canOrder = hasAddress
  && hasPayment
    && isInStock
`,
    right: `const canOrder = hasAddress
  && hasPayment
  && isInStock
`
  },
  {
    rule: '@stylistic/key-spacing',
    summary: 'Put a space after the colon of a property and none before it.',
    wrong: `const product = { name:'Mug', price : 12 }
`,
    right: `const product = { name: 'Mug', price: 12 }
`
  },
  {
    rule: '@stylistic/keyword-spacing',
    summary:
      'Put a space before and after keywords such as `if`, `else` and `return`.',
    wrong: `if(isPaid) ship(order)
`,
    right: `if (isPaid) ship(order)
`
  },
  {
    rule: '@stylistic/lines-between-class-members',
    summary:
      'Put an empty line after each class member that takes more than one line.',
    wrong: `class Cart {
  items: Product[] = []
  add(product: Product) {
    this.items.push(product)
  }
  clear() {
    this.items = []
  }
}
`,
    right: `class Cart {
  items: Product[] = []
  add(product: Product) {
    this.items.push(product)
  }

  clear() {
    this.items = []
  }
}
`,
    note: 'No empty line is needed after a member on one line, such as `items`.'
  },
  {
    rule: '@stylistic/list-style',
    summary:
      'Put spaces inside the braces of objects and none inside square brackets or parentheses. If the first item starts on a new line, put every item and the closing bracket on a new line too.',
    wrong: `const product = {name: 'Mug', price: 12}
const sizes = [ 'S', 'M' ]
const colors = [
  'red', 'blue']
`,
    right: `const product = { name: 'Mug', price: 12 }
const sizes = ['S', 'M']
const colors = [
  'red',
  'blue'
]
`
  },
  {
    rule: '@stylistic/max-statements-per-line',
    summary: 'Write each statement on its own line.',
    wrong: `pay(order); ship(order)
`,
    right: `pay(order)
ship(order)
`
  },
  {
    rule: '@stylistic/member-delimiter-style',
    summary:
      'In a type or interface, write no `;` or `,` after members on their own lines. Separate members on one line with commas.',
    wrong: `type Product = {
  name: string;
  price: number;
}

type Size = { width: number; height: number }
`,
    right: `type Product = {
  name: string
  price: number
}

type Size = { width: number, height: number }
`
  },
  {
    rule: '@stylistic/multiline-ternary',
    summary:
      'When a ternary runs over several lines, start a new line before both `?` and `:`.',
    wrong: `const label = isPaid ? 'Paid'
  : 'Open'
`,
    right: `const label = isPaid
  ? 'Paid'
  : 'Open'
`
  },
  {
    rule: '@stylistic/new-parens',
    summary:
      'Write parentheses after the class name in `new`, also without arguments.',
    wrong: `const createdAt = new Date
`,
    right: `const createdAt = new Date()
`
  },
  {
    rule: '@stylistic/no-extra-parens',
    summary:
      'Do not wrap a function in parentheses when they change nothing. Parentheses around other expressions are not checked.',
    wrong: `const addTax = ((price: number) => price * 1.2)
`,
    right: `const addTax = (price: number) => price * 1.2
`
  },
  {
    rule: '@stylistic/no-floating-decimal',
    summary: 'Write a digit before and after the decimal point.',
    wrong: `const discount = .5
const price = 12.
`,
    right: `const discount = 0.5
const price = 12.0
`
  },
  {
    rule: '@stylistic/no-mixed-operators',
    summary:
      'Use parentheses when an expression mixes `&&` with `||`, so the order is clear. The same goes for mixed comparisons, and for `in` with `instanceof`.',
    wrong: `const isFree = isMember || hasCoupon && total > 50
`,
    right: `const isFree = isMember || (hasCoupon && total > 50)
`
  },
  {
    rule: '@stylistic/no-mixed-spaces-and-tabs',
    summary: 'Do not mix spaces and tabs in the indentation of a line.',
    wrong: `if (isPaid) {
  \tship(order)
}
`,
    right: `if (isPaid) {
  ship(order)
}
`,
    note: 'In Wrong the second line starts with two spaces and a tab, in Right with two spaces.'
  },
  {
    rule: '@stylistic/no-multi-spaces',
    summary:
      'Use one space between words and symbols, also before a comment at the end of a line. Do not line up values with extra spaces.',
    wrong: `const name     = 'Mug'
const currency = 'EUR'
`,
    right: `const name = 'Mug'
const currency = 'EUR'
`
  },
  {
    rule: '@stylistic/no-multiple-empty-lines',
    summary:
      'Use at most one empty line in a row, and none at the start or end of a file.',
    wrong: `pay(order)


ship(order)
`,
    right: `pay(order)

ship(order)
`
  },
  {
    rule: '@stylistic/no-tabs',
    summary: 'Do not use tab characters, not even for indentation. Use spaces.',
    wrong: `if (isPaid) {
\tship(order)
}
`,
    right: `if (isPaid) {
  ship(order)
}
`,
    note: 'In Wrong the second line starts with a tab, in Right with two spaces.'
  },
  {
    rule: '@stylistic/no-trailing-spaces',
    summary:
      'Do not leave spaces or tabs at the end of a line, also not on empty lines or in comments.',
    wrong: `const name = 'Mug' \u0020
const price = 12
`,
    right: `const name = 'Mug'
const price = 12
`,
    note: 'Both sides look the same here. In Wrong the first line ends with two spaces.'
  },
  {
    rule: '@stylistic/no-whitespace-before-property',
    summary:
      'Do not put a space around the dot of a property, or before its square bracket.',
    wrong: `const name = product. name
const price = prices [size]
`,
    right: `const name = product.name
const price = prices[size]
`
  },
  {
    rule: '@stylistic/operator-linebreak',
    summary:
      'When an expression continues on a new line, start that line with the operator.',
    wrong: `const total = price +
  shipping
`,
    right: `const total = price
  + shipping
`
  },
  {
    rule: '@stylistic/padded-blocks',
    summary:
      'Do not put an empty line at the start or end of a block, class or `switch`.',
    wrong: `if (isPaid) {

  ship(order)

}
`,
    right: `if (isPaid) {
  ship(order)
}
`
  },
  {
    rule: '@stylistic/quote-props',
    summary:
      'Write property names without quotes. If one name in an object needs quotes, put quotes around all of them.',
    wrong: `const product = { 'name': 'Mug', 'price': 12 }

const headers = {
  accept: 'text/html',
  'content-type': 'application/json'
}
`,
    right: `const product = { name: 'Mug', price: 12 }

const headers = {
  'accept': 'text/html',
  'content-type': 'application/json'
}
`
  },
  {
    rule: '@stylistic/quotes',
    summary:
      'Put strings in single quotes, also when the text contains one. Backticks are allowed.',
    wrong: `const name = "Mug"
const message = "It's sold out"
`,
    right: `const name = 'Mug'
const message = 'It\\'s sold out'
`
  },
  {
    rule: '@stylistic/rest-spread-spacing',
    summary: 'Do not put a space after `...`.',
    wrong: `const sizes = [... defaultSizes, 'XL']
`,
    right: `const sizes = [...defaultSizes, 'XL']
`
  },
  {
    rule: '@stylistic/semi',
    summary: 'Do not end statements with a semicolon.',
    wrong: `const name = 'Mug';
const price = 12;
`,
    right: `const name = 'Mug'
const price = 12
`
  },
  {
    rule: '@stylistic/semi-spacing',
    summary:
      'Put a space after a semicolon and none before it, such as in a `for` loop.',
    wrong: `for (let page = 1 ;page <= 3;page++) {
  load(page)
}
`,
    right: `for (let page = 1; page <= 3; page++) {
  load(page)
}
`
  },
  {
    rule: '@stylistic/space-before-blocks',
    summary: 'Put a space before the opening `{` of a block.',
    wrong: `if (isPaid){
  ship(order)
}
`,
    right: `if (isPaid) {
  ship(order)
}
`
  },
  {
    rule: '@stylistic/space-before-function-paren',
    summary:
      'Put no space between the name of a function and its parentheses. Put one after `function` without a name, and after `async` in an arrow function.',
    wrong: `function getTotal (price: number) {
  return price + shipping
}

const loadCart = async() => fetch('/cart')
`,
    right: `function getTotal(price: number) {
  return price + shipping
}

const loadCart = async () => fetch('/cart')
`
  },
  {
    rule: '@stylistic/space-in-parens',
    summary: 'Do not put spaces inside parentheses.',
    wrong: `ship( order )
`,
    right: `ship(order)
`
  },
  {
    rule: '@stylistic/space-infix-ops',
    summary:
      'Put a space on both sides of operators such as `+`, `=` and `===`.',
    wrong: `const total = price+shipping
`,
    right: `const total = price + shipping
`
  },
  {
    rule: '@stylistic/space-unary-ops',
    summary:
      'Do not put a space between a value and `!`, `-`, `++` or `--`. Put one after word operators such as `typeof`.',
    wrong: `const isOpen = ! isPaid
const kind = typeof(order)
`,
    right: `const isOpen = !isPaid
const kind = typeof order
`
  },
  {
    rule: '@stylistic/spaced-comment',
    summary: 'Put a space after `//` and `/*`, and before `*/`.',
    wrong: `//Prices include tax
/*Set by the shop*/
const price = 12
`,
    right: `// Prices include tax
/* Set by the shop */
const price = 12
`
  },
  {
    rule: '@stylistic/template-curly-spacing',
    summary: 'Do not put spaces inside `${}` in a template string.',
    wrong: `const title = \`Buy \${ name }\`
`,
    right: `const title = \`Buy \${name}\`
`
  },
  {
    rule: '@stylistic/template-tag-spacing',
    summary: 'Do not put a space between a template tag and its backtick.',
    wrong: `const title = html \`<h1>Mugs</h1>\`
`,
    right: `const title = html\`<h1>Mugs</h1>\`
`
  },
  {
    rule: '@stylistic/type-annotation-spacing',
    summary: 'Put a space after the colon of a type and none before it.',
    wrong: `const price:number = 12

type GetPrice = (name : string) => number
`,
    right: `const price: number = 12

type GetPrice = (name: string) => number
`
  },
  {
    rule: '@stylistic/type-generic-spacing',
    summary:
      'Do not put spaces before or inside the angle brackets of a generic type.',
    wrong: `const prices: Map < string, number > = new Map()
`,
    right: `const prices: Map<string, number> = new Map()
`
  },
  {
    rule: '@stylistic/type-named-tuple-spacing',
    summary:
      'In a tuple type with names, put a space after each colon and none before it.',
    wrong: `type Size = [width:number, height :number]
`,
    right: `type Size = [width: number, height: number]
`
  },
  {
    rule: '@stylistic/wrap-iife',
    summary:
      'Put parentheses around a function that is called right where it is written.',
    wrong: `const total = function () {
  return price + shipping
}()
`,
    right: `const total = (function () {
  return price + shipping
})()
`
  },
  {
    rule: '@stylistic/yield-star-spacing',
    summary: 'Put the `*` right after `yield` and a space after it.',
    wrong: `function* allPages() {
  yield *firstPages()
}
`,
    right: `function* allPages() {
  yield* firstPages()
}
`
  },
  {
    rule: '@stylistic/jsx-closing-bracket-location',
    summary:
      'When the props of a JSX tag are on several lines, put the closing `>` or `/>` on its own line, in line with the start of the tag.',
    wrong: {
      'product.js': `const photo = (
  <img
    src={url}
    alt="Mug" />
)
`
    },
    right: {
      'product.js': `const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
`
    }
  },
  {
    rule: '@stylistic/jsx-closing-tag-location',
    summary:
      'When a JSX element runs over several lines, put the closing tag on its own line, in line with the opening tag.',
    wrong: {
      'product.js': `const message = (
  <p>
    Sold out
    </p>
)
`
    },
    right: {
      'product.js': `const message = (
  <p>
    Sold out
  </p>
)
`
    }
  },
  {
    rule: '@stylistic/jsx-curly-brace-presence',
    summary:
      'Write plain text in JSX without curly braces. Put curly braces around an element that is passed as a prop.',
    wrong: {
      'product.js': `const label = <p className={'price'}>{'Sold out'}</p>
const button = <Button icon=<Star /> />
`
    },
    right: {
      'product.js': `const label = <p className="price">Sold out</p>
const button = <Button icon={<Star />} />
`
    }
  },
  {
    rule: '@stylistic/jsx-curly-newline',
    summary:
      'In JSX, put a line break after `{` and before `}`, or at neither of them.',
    wrong: {
      'product.js': `const label = (
  <p>
    {price
    }
  </p>
)
`
    },
    right: {
      'product.js': `const label = (
  <p>
    {price}
  </p>
)
`
    }
  },
  {
    rule: '@stylistic/jsx-curly-spacing',
    summary: 'Do not put spaces inside curly braces in JSX.',
    wrong: {
      'product.js': `const photo = <img src={ url } />
`
    },
    right: {
      'product.js': `const photo = <img src={url} />
`
    }
  },
  {
    rule: '@stylistic/jsx-equals-spacing',
    summary: 'Do not put spaces around the `=` of a JSX prop.',
    wrong: {
      'product.js': `const photo = <img src = {url} />
`
    },
    right: {
      'product.js': `const photo = <img src={url} />
`
    }
  },
  {
    rule: '@stylistic/jsx-first-prop-new-line',
    summary:
      'When a JSX tag with several props runs over more than one line, put the first prop on a new line too.',
    wrong: {
      'product.js': `const photo = (
  <img src={url}
    alt="Mug"
  />
)
`
    },
    right: {
      'product.js': `const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
`
    }
  },
  {
    rule: '@stylistic/jsx-function-call-newline',
    summary:
      'When a JSX element passed to a function runs over several lines, put a line break before and after it.',
    wrong: {
      'product.js': `render(<Cart>
  <Total />
</Cart>)
`
    },
    right: {
      'product.js': `render(
  <Cart>
    <Total />
  </Cart>
)
`
    }
  },
  {
    rule: '@stylistic/jsx-indent-props',
    summary:
      'Indent JSX props on their own lines by two spaces from the start of the tag.',
    wrong: {
      'product.js': `const photo = (
  <img
      src={url}
      alt="Mug"
  />
)
`
    },
    right: {
      'product.js': `const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
`
    }
  },
  {
    rule: '@stylistic/jsx-max-props-per-line',
    summary:
      'When a JSX tag runs over several lines, put each prop on its own line.',
    wrong: {
      'product.js': `const photo = (
  <img
    src={url} alt="Mug"
  />
)
`
    },
    right: {
      'product.js': `const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
`
    }
  },
  {
    rule: '@stylistic/jsx-one-expression-per-line',
    summary:
      'Put each JSX element or expression on its own line. A single child may stay on the line of its parent.',
    wrong: {
      'product.js': `const total = (
  <p>
    <b>Total</b> {price}
  </p>
)
`
    },
    right: {
      'product.js': `const total = (
  <p>
    <b>Total</b>
    {' '}
    {price}
  </p>
)
`
    },
    note: "`{' '}` keeps the space between the two, because JSX drops line breaks."
  },
  {
    rule: '@stylistic/jsx-quotes',
    summary: 'Put JSX prop values in double quotes.',
    wrong: {
      'product.js': `const photo = <img alt='Mug' />
`
    },
    right: {
      'product.js': `const photo = <img alt="Mug" />
`
    }
  },
  {
    rule: '@stylistic/jsx-tag-spacing',
    summary:
      'Put a space before `/>` in a JSX tag, and no other spaces next to `<`, `>` or `</`.',
    wrong: {
      'product.js': `const photo = <img alt="Mug"/>
const label = <p >Sold out</p>
`
    },
    right: {
      'product.js': `const photo = <img alt="Mug" />
const label = <p>Sold out</p>
`
    }
  },
  {
    rule: '@stylistic/jsx-wrap-multilines',
    summary:
      'Put parentheses around JSX that runs over several lines, with a line break after `(` and before `)`.',
    wrong: {
      'product.js': `const message = <p>
  Sold out
</p>
`
    },
    right: {
      'product.js': `const message = (
  <p>
    Sold out
  </p>
)
`
    }
  }
];
