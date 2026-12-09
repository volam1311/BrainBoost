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
];
