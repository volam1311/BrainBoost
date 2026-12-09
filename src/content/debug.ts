import type { CodeTask, QuizTask } from './types';

export const debugTasks: (CodeTask | QuizTask)[] = [
  {
    id: 'cart-total-bug',
    track: 'debug',
    kind: 'code',
    title: 'The Broken Shopping Cart',
    difficulty: 'Easy',
    minutes: 15,
    brief: [
      'Customers are complaining that the checkout total is wrong. The rules are in the comment at the top of the code. The function has <strong>several</strong> bugs.',
      'Run the tests first and read the failures. Use <code>console.log</code> to look inside the function; logs appear in the console panel.',
    ],
    thinkPrompt: 'Read the code slowly, line by line, before running anything. Which lines look suspicious, and why?',
    hints: [
      'Compare each line with the rules in the comment. Also check the loop bounds and how the subtotal grows.',
      'There are 5 problems: the loop condition, how the subtotal is added up, how SAVE10 is applied, the free-shipping comparison, and the case of the code name. An empty cart is also a special case.',
      'Use i < items.length, subtotal += ..., subtotal * 0.9, subtotal >= 50, and code === "FREESHIP". Return 0 at the start if items.length === 0.',
    ],
    takeaway: 'Bugs often come in clusters. Reading code against a written spec, one rule at a time, finds them faster than guessing.',
    tabs: ['js'],
    starter: {
      html: '',
      css: '',
      js: `// RULES
// - items look like { name: 'Pen', price: 2.5, qty: 4 }; prices are in dollars
// - code "SAVE10" gives 10% off the subtotal
// - shipping costs $5, but it is free if the subtotal (after discount) is $50 or more
// - code "FREESHIP" always removes shipping
// - an empty cart costs $0
// - the result is rounded to cents

function cartTotal(items, code) {
  let subtotal = 0;
  for (let i = 0; i <= items.length; i++) {
    subtotal = items[i].price * items[i].qty;
  }
  if (code === 'SAVE10') subtotal = subtotal - 10;
  let shipping = 5;
  if (subtotal > 50 || code === 'freeship') shipping = 0;
  return Math.round((subtotal + shipping) * 100) / 100;
}

console.log(cartTotal([{ name: 'Pen', price: 2.5, qty: 4 }]));
`,
    },
    solution: {
      html: '',
      css: '',
      js: `function cartTotal(items, code) {
  if (items.length === 0) return 0;
  let subtotal = 0;
  for (let i = 0; i < items.length; i++) {
    subtotal += items[i].price * items[i].qty;
  }
  if (code === 'SAVE10') subtotal = subtotal * 0.9;
  let shipping = 5;
  if (subtotal >= 50 || code === 'FREESHIP') shipping = 0;
  return Math.round((subtotal + shipping) * 100) / 100;
}`,
    },
    tests: [
      { name: 'One item plus shipping', code: `assert(approx(cartTotal([{ name: 'Mug', price: 10, qty: 2 }]), 25), 'Expected 25, got ' + cartTotal([{ name: 'Mug', price: 10, qty: 2 }]));` },
      { name: 'Several items are added up', code: `const r = cartTotal([{ name: 'Book', price: 12, qty: 1 }, { name: 'Pen', price: 3.25, qty: 2 }]);
assert(approx(r, 23.5), 'Expected 23.5, got ' + r);` },
      { name: 'SAVE10 takes 10% off (and can unlock free shipping)', code: `const r = cartTotal([{ name: 'Lamp', price: 40, qty: 1 }, { name: 'Bulb', price: 20, qty: 1 }], 'SAVE10');
assert(approx(r, 54), 'Expected 54, got ' + r);` },
      { name: 'Exactly $50 ships free', code: `const r = cartTotal([{ name: 'Shoes', price: 25, qty: 2 }]);
assert(approx(r, 50), 'Expected 50, got ' + r);` },
      { name: 'FREESHIP removes shipping', code: `const r = cartTotal([{ name: 'Cable', price: 10, qty: 1 }], 'FREESHIP');
assert(approx(r, 10), 'Expected 10, got ' + r);` },
      { name: 'Empty cart costs $0', code: `const r = cartTotal([]);
assert(r === 0, 'Expected 0, got ' + r);` },
    ],
  },
  {
    id: 'pagination-off-by-one',
    track: 'debug',
    kind: 'code',
    title: 'Off-by-One Pagination',
    difficulty: 'Medium',
    minutes: 20,
    brief: [
      'A blog shows 10 posts per page. Readers say page 1 skips the newest posts, the last page is missing, and the label says "Showing 10-20".',
      'Fix <code>totalPages</code>, <code>getPage</code> and <code>pageLabel</code>. Pages are numbered from <strong>1</strong>.',
    ],
    thinkPrompt: 'Work one example by hand: with 45 posts and 10 per page, what are the page count, the item indexes on page 2, and the label for page 5?',
    hints: [
      'Off-by-one bugs happen at edges. Test the first page, the last page and a page past the end in your head.',
      'Page 1 starts at index 0, so start = (page - 1) * perPage. slice(start, end) does not include end. 45 posts need 5 pages, which means rounding up.',
      'totalPages: Math.ceil(count / perPage). getPage: items.slice(start, start + perPage). pageLabel: first = start + 1.',
    ],
    takeaway: 'Off-by-one bugs come from mixing 0-based indexes and 1-based numbers. Write down one concrete example before you code.',
    tabs: ['js'],
    starter: {
      html: '',
      css: '',
      js: `// Pages are numbered from 1.
function totalPages(count, perPage) {
  return Math.floor(count / perPage);
}

function getPage(items, page, perPage) {
  const start = page * perPage;
  return items.slice(start, start + perPage - 1);
}

// Should look like "Showing 11-20 of 45"
function pageLabel(page, perPage, count) {
  const first = (page - 1) * perPage;
  const last = Math.min(page * perPage, count);
  return 'Showing ' + first + '-' + last + ' of ' + count;
}

const posts = Array.from({ length: 45 }, (_, i) => 'Post ' + (i + 1));
console.log(totalPages(45, 10), getPage(posts, 1, 10), pageLabel(2, 10, 45));
`,
    },
    solution: {
      html: '',
      css: '',
      js: `function totalPages(count, perPage) {
  return Math.ceil(count / perPage);
}

function getPage(items, page, perPage) {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
}

function pageLabel(page, perPage, count) {
  const first = (page - 1) * perPage + 1;
  const last = Math.min(page * perPage, count);
  return 'Showing ' + first + '-' + last + ' of ' + count;
}`,
    },
    tests: [
      { name: 'totalPages rounds up', code: `assert(totalPages(45, 10) === 5, '45 posts need 5 pages, got ' + totalPages(45, 10));
assert(totalPages(40, 10) === 4, '40 posts need 4 pages, got ' + totalPages(40, 10));
assert(totalPages(1, 10) === 1, '1 post needs 1 page');
assert(totalPages(0, 10) === 0, '0 posts need 0 pages');` },
      { name: 'Page 1 has the first 10 items', code: `const items = Array.from({ length: 45 }, (_, i) => i + 1);
const p = getPage(items, 1, 10);
assert(JSON.stringify(p) === JSON.stringify([1,2,3,4,5,6,7,8,9,10]), 'Got ' + JSON.stringify(p));` },
      { name: 'Last page and past the end', code: `const items = Array.from({ length: 45 }, (_, i) => i + 1);
assert(JSON.stringify(getPage(items, 5, 10)) === '[41,42,43,44,45]', 'Page 5 got ' + JSON.stringify(getPage(items, 5, 10)));
assert(getPage(items, 6, 10).length === 0, 'Page 6 should be empty');` },
      { name: 'Labels are human-friendly', code: `assert(pageLabel(2, 10, 45) === 'Showing 11-20 of 45', 'Got "' + pageLabel(2, 10, 45) + '"');
assert(pageLabel(5, 10, 45) === 'Showing 41-45 of 45', 'Got "' + pageLabel(5, 10, 45) + '"');` },
    ],
  },
  {
    id: 'trace-the-sort',
    track: 'debug',
    kind: 'quiz',
    title: 'Trace the Mystery Function',
    difficulty: 'Medium',
    minutes: 15,
    brief: [
      'You can\'t run this code. You have to trace it in your head (or on paper) the way a computer would.',
      'Tracing builds the mental model that lets you spot bugs without trial and error.',
    ],
    thinkPrompt: 'Before answering: in your own words, what do you think mystery() does? Write down the values of a, i and j after the first loop step for [5, 2, 4, 1].',
    hints: [
      'Use a table with columns i, key, j, a. Add a row every time something changes.',
      'Each outer step takes a[i] (the key) and moves bigger values one place to the right until the key fits.',
      'This is insertion sort. Each shift fixes exactly one "inversion": a pair that is in the wrong order. [5, 2, 4, 1] has 5 such pairs.',
    ],
    takeaway: 'Tracing by hand is slow at first, but it trains you to "run" code in your head. That skill is exactly what disappears when you only ask an AI.',
    material: `function mystery(arr) {
  const a = [...arr];
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];   // "shift"
      j--;
    }
    a[j + 1] = key;
  }
  return a;
}`,
    questions: [
      { type: 'choice', prompt: 'What does mystery([5, 2, 4, 1]) return?', options: ['[5, 4, 2, 1]', '[1, 2, 4, 5]', '[2, 5, 4, 1]', '[1, 5, 2, 4]'], correct: [1], explain: 'It sorts the array in ascending order (insertion sort).' },
      { type: 'choice', prompt: 'What is a right after the first outer step (i = 1) finishes?', options: ['[2, 5, 4, 1]', '[5, 2, 4, 1]', '[1, 2, 4, 5]', '[2, 4, 5, 1]'], correct: [0], explain: 'key = 2. 5 > 2, so 5 shifts right, and 2 goes into index 0.' },
      { type: 'number', prompt: 'In total, how many times does the "shift" line run for [5, 2, 4, 1]?', min: 5, max: 5, explain: 'i=1: 1 shift. i=2: 1 shift (5). i=3: 3 shifts (5, 4, 2). That is 5, which is the number of out-of-order pairs.' },
      { type: 'choice', prompt: 'Which input of length 4 makes it do the MOST shifts?', options: ['[1, 2, 3, 4]', '[4, 3, 2, 1]', '[2, 1, 4, 3]', '[1, 3, 2, 4]'], correct: [1], explain: 'A reversed array has every pair out of order: 6 shifts. A sorted one needs 0.' },
      { type: 'choice', prompt: 'If a[j] > key were changed to a[j] >= key, what would happen?', options: ['It would crash', 'It would sort in descending order', 'It would still sort, but equal values would swap their order and it would do extra shifts', 'It would loop forever'], correct: [2], explain: 'It still sorts, but it is no longer "stable": equal elements no longer keep their original order.' },
    ],
  },
  {
    id: 'fermi-estimates',
    track: 'debug',
    kind: 'quiz',
    title: 'Fermi Estimates',
    difficulty: 'Medium',
    minutes: 20,
    brief: [
      'No searching. Estimate each number by breaking it into smaller pieces you can reason about.',
      'Answers count as correct if they are in a sensible range. Being close beats being precise. You can type large numbers like <code>30000</code>, <code>30k</code>, <code>2.5M</code> or <code>2.5e9</code>.',
    ],
    thinkPrompt: 'Choose one question and write your chain of assumptions (for example: people × how often × how much) before you see any answer fields.',
    hints: [
      'Turn each question into a multiplication of things you can guess: how many people, how often, how much each time.',
      'Pizza: how often does a typical person eat pizza, and how much of one? Heartbeats: beats per minute × minutes per year. Life: years × days × hours × minutes × seconds.',
      'Rough anchors: about 1 pizza meal every 2 weeks at 3/8 of a pizza; a resting heart rate of about 70 bpm; a shower flows about 8–12 L per minute; a year has about 31.5 million seconds.',
    ],
    takeaway: 'Breaking a big unknown into small guessable parts is a core skill in engineering, business and science, and it is useless to hand off to a chatbot.',
    questions: [
      { type: 'number', prompt: 'About how many pizzas are eaten per day in a city of 1 million people?', min: 5000, max: 150000, unit: 'pizzas', explain: 'For example: 1,000,000 people × (1 pizza meal / 14 days) × 0.375 pizza ≈ 27,000 per day. Anything from about 5k to 150k shows good reasoning.' },
      { type: 'number', prompt: 'About how many times does a human heart beat in one year?', min: 25000000, max: 50000000, unit: 'beats', explain: '70 beats/min × 60 × 24 × 365 ≈ 36.8 million.' },
      { type: 'number', prompt: 'How many litres of water does a 10-minute shower use?', min: 50, max: 200, unit: 'litres', explain: 'A typical shower head flows 8–12 L/min, so about 80–120 L.' },
      { type: 'number', prompt: 'About how many seconds are in an 80-year life?', min: 2000000000, max: 3000000000, unit: 'seconds', explain: '80 × 365 × 24 × 3600 ≈ 2.5 billion.' },
    ],
  },
  {
    id: 'age-calculator-bug',
    track: 'debug',
    kind: 'code',
    title: 'The Birthday Bug',
    difficulty: 'Easy',
    minutes: 15,
    brief: [
      'A sign-up form checks whether users are 18 or older, but some users get the wrong age. Dates are always strings like <code>"2008-03-10"</code>.',
      'Find and fix the bug in <code>ageOn(birth, today)</code>. There is <strong>one</strong> bug, but it is sneaky.',
    ],
    thinkPrompt: 'Without running it: work out by hand what ageOn("2000-03-10", "2026-05-05") should return, and what the code actually returns. Where do they differ?',
    hints: [
      'Test a birthday that has already passed this year, but on a day-of-month bigger than today\'s.',
      'The condition decides "has the birthday happened yet this year?". The day only matters when the month is the same.',
      'if (tm < bm || (tm === bm && td < bd)) age--. Also convert the parts to numbers with .map(Number).',
    ],
    takeaway: 'Combining conditions with || versus "and only when…" is a classic logic slip. Writing out the cases (earlier month, same month, later month) catches it.',
    tabs: ['js'],
    starter: {
      html: '',
      css: '',
      js: `// Returns someone's age in whole years on the date "today".
function ageOn(birth, today) {
  const [by, bm, bd] = birth.split('-');
  const [ty, tm, td] = today.split('-');
  let age = ty - by;
  if (tm < bm || td < bd) age--;
  return age;
}

console.log(ageOn('2000-03-10', '2026-05-05'));
`,
    },
    solution: {
      html: '',
      css: '',
      js: `function ageOn(birth, today) {
  const [by, bm, bd] = birth.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age--;
  return age;
}`,
    },
    tests: [
      { name: 'Birthday already passed this year', code: `assert(ageOn('2000-03-10', '2026-05-05') === 26, 'Expected 26, got ' + ageOn('2000-03-10', '2026-05-05'));` },
      { name: 'Birthday not yet reached', code: `assert(ageOn('2000-12-31', '2026-12-30') === 25, 'Expected 25, got ' + ageOn('2000-12-31', '2026-12-30'));
assert(ageOn('2008-06-15', '2026-06-14') === 17, 'The day before an 18th birthday should be 17');` },
      { name: 'On the birthday itself', code: `assert(ageOn('2008-06-15', '2026-06-15') === 18, 'Expected 18 on the birthday');` },
      { name: 'Leap-day birthdays', code: `assert(ageOn('2004-02-29', '2025-02-28') === 20, 'Expected 20, got ' + ageOn('2004-02-29', '2025-02-28'));
assert(ageOn('2004-02-29', '2025-03-01') === 21, 'Expected 21, got ' + ageOn('2004-02-29', '2025-03-01'));` },
    ],
  },
  {
    id: 'mutation-sort-bug',
    track: 'debug',
    kind: 'code',
    title: 'The Disappearing Discount',
    difficulty: 'Medium',
    minutes: 20,
    brief: [
      'In an online shop, after a "10% off" preview is shown, the <em>original</em> prices change too. And the "cheapest first" list is not sorted at all.',
      'Fix <code>applyDiscount</code>, <code>sortByPrice</code> and <code>cheapest</code> so they match their comments. None of them may change the list they receive.',
    ],
    thinkPrompt: 'Explain the difference between copying an array and copying a reference to it. Which lines in this code might be changing data they shouldn\'t?',
    hints: [
      'In JavaScript, const result = products does not copy anything: both names point to the same array and the same objects.',
      'Use products.map(p => ({ ...p, price: … })) to create new objects. .sort() sorts in place, so copy first with [...products]. A sort comparator must return a number, not true/false.',
      'applyDiscount: products.map(p => ({ ...p, price: Math.round(p.price * (100 - pct)) / 100 })). sortByPrice: [...products].sort((a, b) => a.price - b.price).',
    ],
    takeaway: 'Accidentally changing shared data is one of the most common bugs in real apps, and it is why React insists on new objects. Also, a comparator must return a negative, zero or positive number.',
    tabs: ['js'],
    starter: {
      html: '',
      css: '',
      js: `// Products look like { name: 'Lamp', price: 25 }.

// Returns a NEW list with every price reduced by pct percent, rounded to cents.
function applyDiscount(products, pct) {
  const result = products;
  for (const p of result) p.price = p.price - (p.price * pct) / 100;
  return result;
}

// Returns a NEW list sorted from cheapest to most expensive.
function sortByPrice(products) {
  return products.sort((a, b) => a.price > b.price);
}

// Returns the names of the n cheapest products.
function cheapest(products, n) {
  return sortByPrice(products).slice(0, n).map((p) => p.name);
}

const shop = [{ name: 'Desk', price: 100 }, { name: 'Mug', price: 25 }, { name: 'Pen', price: 9 }, { name: 'Lamp', price: 50 }];
console.log(cheapest(shop, 2), shop);
`,
    },
    solution: {
      html: '',
      css: '',
      js: `function applyDiscount(products, pct) {
  return products.map((p) => ({ ...p, price: Math.round(p.price * (100 - pct)) / 100 }));
}

function sortByPrice(products) {
  return [...products].sort((a, b) => a.price - b.price);
}

function cheapest(products, n) {
  return sortByPrice(products).slice(0, n).map((p) => p.name);
}`,
    },
    tests: [
      { name: 'applyDiscount does not change the original', code: `const shop = [{ name: 'Lamp', price: 19.99 }, { name: 'Mug', price: 8 }];
const sale = applyDiscount(shop, 10);
assert(shop[0].price === 19.99 && shop[1].price === 8, 'The original prices changed: ' + JSON.stringify(shop));
assert(sale !== shop, 'applyDiscount must return a new array');` },
      { name: 'applyDiscount rounds to cents', code: `const sale = applyDiscount([{ name: 'Lamp', price: 19.99 }, { name: 'Mug', price: 8 }], 10);
assert(sale[0].price === 17.99, 'Expected 17.99, got ' + sale[0].price);
assert(sale[1].price === 7.2, 'Expected 7.2, got ' + sale[1].price);` },
      { name: 'sortByPrice sorts numbers correctly, without changing the input', code: `const shop = [{ name: 'Desk', price: 100 }, { name: 'Mug', price: 25 }, { name: 'Pen', price: 9 }, { name: 'Lamp', price: 50 }];
const sorted = sortByPrice(shop).map((p) => p.price);
assert(JSON.stringify(sorted) === '[9,25,50,100]', 'Got ' + JSON.stringify(sorted));
assert(shop[0].name === 'Desk', 'sortByPrice reordered the original list');` },
      { name: 'cheapest returns the n cheapest names', code: `const shop = [{ name: 'Desk', price: 100 }, { name: 'Mug', price: 25 }, { name: 'Pen', price: 9 }, { name: 'Lamp', price: 50 }];
assert(JSON.stringify(cheapest(shop, 2)) === '["Pen","Mug"]', 'Got ' + JSON.stringify(cheapest(shop, 2)));` },
    ],
  },
  {
    id: 'predict-the-output',
    track: 'debug',
    kind: 'quiz',
    title: 'Predict the Output: JavaScript Traps',
    difficulty: 'Hard',
    minutes: 15,
    brief: [
      'No running allowed. Predict what each snippet prints. These are the traps behind many real bugs, and an AI won\'t be next to you when you read code in a review.',
    ],
    thinkPrompt: 'Pick the snippet you are least sure about and explain, step by step, what the JavaScript engine does with it.',
    hints: [
      'Snippet 1 is about var versus let in loops and when the timeout callbacks actually run. Snippet 4 is about what .sort() compares by default.',
      'var has ONE variable shared by all the loop iterations; let has a new one for each. Default sort converts values to strings. Arrays are passed by reference.',
      'Answers: 3 3 3; false; 3; [1, 10, 5]; "53" and 2.',
    ],
    takeaway: 'Being able to predict output is what lets you read code critically. Each of these traps has caused real production bugs.',
    material: `// 1
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));

// 2
console.log(0.1 + 0.2 === 0.3);

// 3
const a = [1, 2];
const b = a;
b.push(3);
console.log(a.length);

// 4
console.log([10, 1, 5].sort());

// 5
console.log('5' + 3, '5' - 3);`,
    questions: [
      { type: 'choice', prompt: 'Snippet 1 prints:', options: ['0 1 2', '3 3 3', '0 0 0', 'undefined undefined undefined'], correct: [1], explain: 'var creates one shared i. The callbacks run after the loop has finished, when i is 3. With let, each iteration gets its own i, giving 0 1 2.' },
      { type: 'choice', prompt: 'Snippet 2 prints:', options: ['true', 'false', 'NaN', 'An error'], correct: [1], explain: '0.1 + 0.2 is 0.30000000000000004 in floating point. Compare with a tolerance, or work in whole cents.' },
      { type: 'number', prompt: 'Snippet 3 prints:', min: 3, max: 3, explain: 'b is the same array as a, not a copy. Use [...a] to copy.' },
      { type: 'choice', prompt: 'Snippet 4 prints:', options: ['[1, 5, 10]', '[10, 5, 1]', '[1, 10, 5]', '[5, 1, 10]'], correct: [2], explain: 'The default sort compares strings: "1" < "10" < "5". Use .sort((a, b) => a - b) for numbers.' },
      { type: 'choice', prompt: 'Snippet 5 prints:', options: ['8 2', '"53" 2', '53 "2"', '8 "2"'], correct: [1], explain: '+ with a string joins text ("53"), but - only works on numbers, so "5" becomes 5 and the result is 2.' },
    ],
  },
];
