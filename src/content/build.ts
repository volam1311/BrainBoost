import type { CodeTask } from './types';

export const buildTasks: CodeTask[] = [
  {
    id: 'tip-calculator',
    track: 'build',
    kind: 'code',
    title: 'Tip Calculator',
    difficulty: 'Easy',
    minutes: 15,
    brief: [
      'Friends at a restaurant want to split the bill fairly. Build a calculator that shows how much each person pays.',
      'The HTML is ready. Write the JavaScript so that, whenever any input changes, <code>#tip-amount</code> shows the tip per person and <code>#total</code> shows the total per person (bill + tip, divided by people).',
      'Format money as <code>$7.50</code> (2 decimals). If the bill is empty or not positive, or people is less than 1, show <code>$0.00</code> in both.',
    ],
    thinkPrompt: 'Before coding: write the formula for the total per person, and list which events you will listen to.',
    hints: [
      'Break it down: read the 3 numbers, check they make sense, calculate, then write the results. One function can do all four steps.',
      'Use parseFloat(input.value). The "input" event fires every time the user types. Call the same update() function for all three inputs, and once at the start.',
      'tipTotal = bill * tip / 100. Per person: (tipTotal / people).toFixed(2) and ((bill + tipTotal) / people).toFixed(2). Put "$" in front.',
    ],
    takeaway: 'Splitting the job into read, check, calculate and display makes even a small UI easy to get right. Always handle bad input on purpose.',
    tabs: ['html', 'css', 'js'],
    starter: {
      html: `<main class="card">
  <h1>Split the bill</h1>
  <label>Bill ($) <input id="bill" type="number" min="0" step="0.01" placeholder="0.00"></label>
  <label>Tip (%) <input id="tip" type="number" min="0" value="15"></label>
  <label>People <input id="people" type="number" min="1" value="1"></label>
  <p>Tip per person: <strong id="tip-amount">$0.00</strong></p>
  <p>Total per person: <strong id="total">$0.00</strong></p>
</main>`,
      css: `body { font-family: system-ui, sans-serif; background: #f4f1ea; display: grid; place-items: center; min-height: 100vh; margin: 0; }
.card { background: white; padding: 24px 28px; border-radius: 14px; box-shadow: 0 4px 20px #0001; width: 260px; }
label { display: flex; justify-content: space-between; margin: 10px 0; gap: 8px; }
input { width: 100px; }`,
      js: `// 1. Get the inputs and outputs with document.getElementById
// 2. Write an update() function
// 3. Run update() when any input changes
`,
    },
    solution: {
      html: '',
      css: '',
      js: `const bill = document.getElementById('bill');
const tip = document.getElementById('tip');
const people = document.getElementById('people');
const tipOut = document.getElementById('tip-amount');
const totalOut = document.getElementById('total');

function money(n) {
  return '$' + n.toFixed(2);
}

function update() {
  const b = parseFloat(bill.value);
  const t = parseFloat(tip.value) || 0;
  const p = parseInt(people.value, 10);
  if (!(b > 0) || !(p >= 1)) {
    tipOut.textContent = money(0);
    totalOut.textContent = money(0);
    return;
  }
  const tipTotal = (b * t) / 100;
  tipOut.textContent = money(tipTotal / p);
  totalOut.textContent = money((b + tipTotal) / p);
}

[bill, tip, people].forEach((el) => el.addEventListener('input', update));
update();`,
    },
    tests: [
      { name: 'Shows $0.00 before a bill is entered', code: `assert($('#total').textContent.trim() === '$0.00', 'Expected $0.00, got ' + $('#total').textContent);` },
      {
        name: '$100 bill, 15% tip, 2 people',
        code: `type('#bill', 100); type('#tip', 15); type('#people', 2);
assert($('#tip-amount').textContent.trim() === '$7.50', 'Tip per person should be $7.50, got ' + $('#tip-amount').textContent);
assert($('#total').textContent.trim() === '$57.50', 'Total per person should be $57.50, got ' + $('#total').textContent);`,
      },
      {
        name: 'Rounds to cents: $59.99, 20%, 3 people',
        code: `type('#bill', 59.99); type('#tip', 20); type('#people', 3);
assert($('#tip-amount').textContent.trim() === '$4.00', 'Expected $4.00, got ' + $('#tip-amount').textContent);
assert($('#total').textContent.trim() === '$24.00', 'Expected $24.00, got ' + $('#total').textContent);`,
      },
      {
        name: 'Handles 0 people without breaking',
        code: `type('#bill', 80); type('#people', 0);
assert($('#total').textContent.trim() === '$0.00', 'Expected $0.00 for 0 people, got ' + $('#total').textContent);
assert($('#tip-amount').textContent.trim() === '$0.00', 'Expected $0.00 tip for 0 people');`,
      },
    ],
  },
  {
    id: 'unit-converter',
    track: 'build',
    kind: 'code',
    title: 'Distance Converter',
    difficulty: 'Easy',
    minutes: 20,
    brief: [
      'A hiking club gets maps in kilometres and trail signs in miles. Build a converter between metres (<code>m</code>), kilometres (<code>km</code>), miles (<code>mi</code>) and feet (<code>ft</code>).',
      'Write a function <code>convertUnits(value, from, to)</code> that returns a number. Example: <code>convertUnits(1, "mi", "m")</code> → 1609.344. Facts: 1 mi = 1609.344 m, 1 ft = 0.3048 m.',
      'Connect it to the page: when <code>#value</code>, <code>#from</code> or <code>#to</code> changes, show the result in <code>#result</code> with 2 decimals (for example <code>1.61</code>). If the value is not a number, show nothing.',
    ],
    thinkPrompt: 'How will you avoid writing 12 separate formulas (one for each pair of units)? Describe your idea.',
    hints: [
      'With 4 units there are 12 pairs. Is there one unit that every other unit could pass through?',
      'Convert to metres first, then from metres to the target unit. One table of "metres per unit" is enough.',
      'const M = { m: 1, km: 1000, mi: 1609.344, ft: 0.3048 }; return value * M[from] / M[to];',
    ],
    takeaway: 'Choosing a good representation (everything goes through metres) turns 12 cases into 1. Keeping the logic (convertUnits) apart from the UI makes it easy to test.',
    tabs: ['html', 'css', 'js'],
    starter: {
      html: `<main class="card">
  <h1>Distance converter</h1>
  <input id="value" type="number" placeholder="Enter a distance">
  <div class="row">
    <select id="from"><option value="m">metres</option><option value="km" selected>kilometres</option><option value="mi">miles</option><option value="ft">feet</option></select>
    →
    <select id="to"><option value="m">metres</option><option value="km">kilometres</option><option value="mi" selected>miles</option><option value="ft">feet</option></select>
  </div>
  <p class="result">= <span id="result"></span></p>
</main>`,
      css: `body { font-family: system-ui, sans-serif; background: #eaf2ef; display: grid; place-items: center; min-height: 100vh; margin: 0; }
.card { background: white; padding: 24px; border-radius: 14px; width: 280px; }
input, select { font-size: 1rem; padding: 6px; }
.row { display: flex; gap: 8px; align-items: center; margin: 12px 0; }
.result { font-size: 1.6rem; font-weight: 700; }`,
      js: `function convertUnits(value, from, to) {
  // your code
}

// Now connect it to the page
`,
    },
    solution: {
      html: '',
      css: '',
      js: `const METRES_PER = { m: 1, km: 1000, mi: 1609.344, ft: 0.3048 };

function convertUnits(value, from, to) {
  return (value * METRES_PER[from]) / METRES_PER[to];
}

const valueEl = document.getElementById('value');
const fromEl = document.getElementById('from');
const toEl = document.getElementById('to');
const resultEl = document.getElementById('result');

function update() {
  const v = parseFloat(valueEl.value);
  resultEl.textContent = isNaN(v) ? '' : convertUnits(v, fromEl.value, toEl.value).toFixed(2);
}

[valueEl, fromEl, toEl].forEach((el) => {
  el.addEventListener('input', update);
  el.addEventListener('change', update);
});
update();`,
    },
    tests: [
      { name: 'convertUnits(1, "mi", "m") is 1609.344', code: `assert(typeof convertUnits === 'function', 'convertUnits is not defined');
assert(approx(convertUnits(1, 'mi', 'm'), 1609.344, 1e-6), 'Got ' + convertUnits(1, 'mi', 'm'));` },
      { name: 'convertUnits works for every pair', code: `assert(approx(convertUnits(5000, 'ft', 'km'), 1.524, 1e-9), '5000 ft should be 1.524 km');
assert(approx(convertUnits(2, 'km', 'm'), 2000), '2 km should be 2000 m');
assert(approx(convertUnits(7, 'm', 'm'), 7), 'Same unit should give the same value');` },
      { name: 'Page shows 10 km = 6.21 mi', code: `type('#from', 'km'); type('#to', 'mi'); type('#value', 10);
assert($('#result').textContent.trim() === '6.21', 'Expected 6.21, got "' + $('#result').textContent + '"');` },
      { name: 'Page updates when the unit changes', code: `type('#value', 3); type('#from', 'ft'); type('#to', 'm');
assert($('#result').textContent.trim() === '0.91', 'Expected 0.91, got "' + $('#result').textContent + '"');` },
      { name: 'Empty input shows nothing', code: `type('#value', '');
assert($('#result').textContent.trim() === '', 'Expected an empty result, got "' + $('#result').textContent + '"');` },
    ],
  },
  {
    id: 'todo-filters',
    track: 'build',
    kind: 'code',
    title: 'To-Do List with Filters',
    difficulty: 'Medium',
    minutes: 30,
    brief: [
      'Build the classic to-do list yourself, without copying one.',
      'Typing in <code>#new-todo</code> and clicking <code>#add</code> adds an <code>&lt;li class="todo"&gt;</code> to <code>#list</code> with the text, then clears the input. Ignore empty or blank text.',
      'Clicking a to-do toggles the class <code>done</code>. <code>#count</code> always shows how many are not done, as <code>2 left</code>.',
      'The buttons <code>#filter-all</code>, <code>#filter-active</code> and <code>#filter-done</code> show all, only not-done, or only done items. Hide the others with <code>display: none</code>.',
    ],
    thinkPrompt: 'Where does the "truth" live: in the DOM, or in a JavaScript array? Describe your approach and the function(s) that update the screen.',
    hints: [
      'Every action (add, toggle, filter) changes something, and then the screen must catch up. Can one function bring the screen up to date after any action?',
      'Keep a variable filter = "all". Write render() that loops over the items, sets each one\'s display based on the filter and its done class, and updates the count.',
      'In render(): for each li, const done = li.classList.contains("done"); show it if filter === "all" or (filter === "done") === done. Count the items that are not done.',
    ],
    takeaway: 'A single render() function that redraws everything from the current state is the core idea behind frameworks like React.',
    tabs: ['html', 'css', 'js'],
    starter: {
      html: `<main class="card">
  <h1>Today</h1>
  <div class="row"><input id="new-todo" placeholder="What needs doing?"><button id="add">Add</button></div>
  <ul id="list"></ul>
  <footer>
    <span id="count">0 left</span>
    <button id="filter-all">All</button>
    <button id="filter-active">Active</button>
    <button id="filter-done">Done</button>
  </footer>
</main>`,
      css: `body { font-family: system-ui, sans-serif; background: #f1eef6; display: grid; place-items: center; min-height: 100vh; margin: 0; }
.card { background: white; padding: 24px; border-radius: 14px; width: 320px; }
.row { display: flex; gap: 8px; } .row input { flex: 1; }
ul { padding: 0; list-style: none; }
li.todo { padding: 8px; border-bottom: 1px solid #eee; cursor: pointer; }
li.done { text-decoration: line-through; color: #999; }
footer { display: flex; gap: 6px; align-items: center; font-size: .9rem; }
#count { margin-right: auto; }`,
      js: `// Your code here
`,
    },
    solution: {
      html: '',
      css: '',
      js: `const input = document.getElementById('new-todo');
const list = document.getElementById('list');
const count = document.getElementById('count');
let filter = 'all';

function render() {
  let left = 0;
  for (const li of list.children) {
    const done = li.classList.contains('done');
    if (!done) left++;
    const show = filter === 'all' || (filter === 'done') === done;
    li.style.display = show ? '' : 'none';
  }
  count.textContent = left + ' left';
}

function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement('li');
  li.className = 'todo';
  li.textContent = text;
  li.addEventListener('click', () => {
    li.classList.toggle('done');
    render();
  });
  list.appendChild(li);
  input.value = '';
  render();
}

document.getElementById('add').addEventListener('click', addTodo);
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTodo(); });
for (const f of ['all', 'active', 'done']) {
  document.getElementById('filter-' + f).addEventListener('click', () => { filter = f; render(); });
}
render();`,
    },
    tests: [
      { name: 'Adds to-dos and clears the input', code: `type('#new-todo', 'Buy milk'); click('#add');
type('#new-todo', 'Read a book'); click('#add');
const items = document.querySelectorAll('#list li.todo');
assert(items.length === 2, 'Expected 2 items, found ' + items.length);
assert(items[0].textContent.includes('Buy milk'), 'First item should say "Buy milk"');
assert($('#new-todo').value === '', 'The input should be cleared after adding');` },
      { name: 'Ignores blank to-dos', code: `type('#new-todo', '   '); click('#add');
assert(document.querySelectorAll('#list li.todo').length === 2, 'A blank to-do was added');` },
      { name: 'Clicking toggles done and updates the count', code: `assert($('#count').textContent.trim() === '2 left', 'Expected "2 left", got "' + $('#count').textContent + '"');
document.querySelectorAll('#list li.todo')[0].click();
assert(document.querySelectorAll('#list li.todo')[0].classList.contains('done'), 'First item should have class "done"');
assert($('#count').textContent.trim() === '1 left', 'Expected "1 left", got "' + $('#count').textContent + '"');` },
      { name: 'Filters show the right items', code: `const visible = () => [...document.querySelectorAll('#list li.todo')]
  .filter((li) => getComputedStyle(li).display !== 'none' && !li.hidden)
  .map((li) => li.textContent.trim());
click('#filter-active');
let v = visible();
assert(v.length === 1 && v[0].includes('Read a book'), 'Active filter shows: ' + JSON.stringify(v));
click('#filter-done');
v = visible();
assert(v.length === 1 && v[0].includes('Buy milk'), 'Done filter shows: ' + JSON.stringify(v));
click('#filter-all');
assert(visible().length === 2, 'All filter should show 2 items');` },
    ],
  },
  {
    id: 'pomodoro',
    track: 'build',
    kind: 'code',
    title: 'Pomodoro Focus Timer',
    difficulty: 'Hard',
    minutes: 35,
    brief: [
      'A focus timer helps you think deeply for 25 minutes at a time. Build one.',
      'Write <code>formatTime(totalSeconds)</code>, which returns <code>"MM:SS"</code>: <code>formatTime(65)</code> → <code>"01:05"</code>.',
      '<code>#display</code> starts at <code>25:00</code>. <code>#start</code> counts down by one second each second. <code>#pause</code> stops it. <code>#reset</code> stops it and goes back to <code>25:00</code>. Stop at <code>00:00</code>.',
      'Watch out: clicking Start twice must <strong>not</strong> make the timer run twice as fast.',
    ],
    thinkPrompt: 'What state does the timer need to remember? What could go wrong if Start is clicked twice, and how will you prevent it?',
    hints: [
      'You need two pieces of state: the seconds remaining, and whether a timer is currently running.',
      'Save the id from setInterval in a variable. In Start, if that variable is already set, return early. Pause calls clearInterval and sets it back to null.',
      'formatTime: const m = Math.floor(s / 60), sec = s % 60; return String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0").',
    ],
    takeaway: 'Timers and events cause "state" bugs: things that happen twice or at the wrong time. Guard them by keeping explicit state (is it running?).',
    tabs: ['html', 'css', 'js'],
    starter: {
      html: `<main class="card">
  <p class="label">Focus</p>
  <div id="display">25:00</div>
  <div class="row">
    <button id="start">Start</button>
    <button id="pause">Pause</button>
    <button id="reset">Reset</button>
  </div>
</main>`,
      css: `body { font-family: system-ui, sans-serif; background: #2b2d42; color: white; display: grid; place-items: center; min-height: 100vh; margin: 0; }
.card { text-align: center; }
#display { font-size: 5rem; font-variant-numeric: tabular-nums; margin: 10px 0 20px; }
.row { display: flex; gap: 10px; justify-content: center; }
button { font-size: 1rem; padding: 8px 16px; border-radius: 8px; border: 0; cursor: pointer; }`,
      js: `function formatTime(totalSeconds) {
  // your code
}

// Timer logic here
`,
    },
    solution: {
      html: '',
      css: '',
      js: `const WORK_SECONDS = 25 * 60;
let remaining = WORK_SECONDS;
let timerId = null;
const display = document.getElementById('display');

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function show() {
  display.textContent = formatTime(remaining);
}

function pause() {
  clearInterval(timerId);
  timerId = null;
}

document.getElementById('start').addEventListener('click', () => {
  if (timerId !== null || remaining === 0) return;
  timerId = setInterval(() => {
    remaining -= 1;
    show();
    if (remaining === 0) pause();
  }, 1000);
});
document.getElementById('pause').addEventListener('click', pause);
document.getElementById('reset').addEventListener('click', () => {
  pause();
  remaining = WORK_SECONDS;
  show();
});
show();`,
    },
    tests: [
      { name: 'formatTime pads minutes and seconds', code: `assert(typeof formatTime === 'function', 'formatTime is not defined');
for (const [s, want] of [[0, '00:00'], [65, '01:05'], [599, '09:59'], [1500, '25:00']]) {
  assert(formatTime(s) === want, 'formatTime(' + s + ') should be ' + want + ', got ' + formatTime(s));
}` },
      { name: 'Starts at 25:00', code: `assert($('#display').textContent.trim() === '25:00', 'Expected 25:00');` },
      { name: 'Counts down, and a double click does not speed it up', code: `click('#start'); click('#start');
await wait(2200);
const t = $('#display').textContent.trim();
assert(t === '24:58', 'After about 2 seconds expected 24:58, got ' + t + (t < '24:58' ? ' (is it running twice?)' : ''));` },
      { name: 'Pause stops the countdown', code: `click('#pause');
const before = $('#display').textContent.trim();
await wait(1300);
assert($('#display').textContent.trim() === before, 'The display changed while paused');` },
      { name: 'Reset goes back to 25:00 and stays there', code: `click('#start'); await wait(1100); click('#reset');
assert($('#display').textContent.trim() === '25:00', 'Expected 25:00 after reset');
await wait(1200);
assert($('#display').textContent.trim() === '25:00', 'The timer kept running after reset');` },
    ],
  },
];
