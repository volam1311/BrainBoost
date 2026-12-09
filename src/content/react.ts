import type { CodeTask } from './types';

const ROOT_HTML = '<div id="root"></div>';

const REACT_STARTER = (component: string, note: string) => `import { useState } from 'react';
import { createRoot } from 'react-dom/client';

function ${component}() {
  // ${note}
  return <div className="card">TODO</div>;
}

createRoot(document.getElementById('root')).render(<${component} />);
`;

const CARD_CSS = `body { font-family: system-ui, sans-serif; background: #eef1f8; display: grid; place-items: center; min-height: 100vh; margin: 0; }
.card { background: white; padding: 24px; border-radius: 14px; min-width: 280px; box-shadow: 0 4px 20px #0001; }
button { font-size: 1rem; padding: 6px 14px; margin: 4px; border-radius: 8px; border: 1px solid #ccd; cursor: pointer; }
button:disabled { opacity: .4; cursor: not-allowed; }`;

export const reactTasks: CodeTask[] = [
  {
    id: 'react-counter',
    track: 'build',
    kind: 'code',
    framework: 'react',
    title: 'React: Limited Counter',
    difficulty: 'Easy',
    minutes: 20,
    brief: [
      'Your first React component. Learn <strong>state</strong>: values React remembers and re-draws when they change.',
      'Show the count in <code>#count</code> (starts at 0). <code>#inc</code> adds the step and <code>#dec</code> subtracts it. <code>#reset</code> goes back to 0.',
      'The step comes from a number input <code>#step</code> (default 1). The count must stay between <strong>0 and 10</strong>: clamp it, and disable <code>#dec</code> at 0 and <code>#inc</code> at 10.',
    ],
    thinkPrompt: 'What pieces of state does this component need? What should happen if the count is 8, the step is 4 and you press +?',
    hints: [
      'You need two useState values: count and step. Everything else (like "is the button disabled?") can be worked out from them while rendering.',
      'Write a clamp(n) helper: Math.min(10, Math.max(0, n)). Use it in both onClick handlers. Use disabled={count === 10} on the + button.',
      'const [count, setCount] = useState(0); const [step, setStep] = useState(1); <input id="step" type="number" value={step} onChange={e => setStep(Number(e.target.value) || 1)} />',
    ],
    takeaway: 'In React you store the minimum state and work everything else out while rendering. "Disabled" is never stored; it follows from the count.',
    tabs: ['js', 'css', 'html'],
    starter: { html: ROOT_HTML, css: CARD_CSS, js: REACT_STARTER('Counter', 'Use useState for the count and the step') },
    solution: {
      html: '',
      css: '',
      js: `import { useState } from 'react';
import { createRoot } from 'react-dom/client';

const MIN = 0;
const MAX = 10;
const clamp = (n) => Math.min(MAX, Math.max(MIN, n));

function Counter() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  return (
    <div className="card">
      <h1 id="count">{count}</h1>
      <label>
        Step <input id="step" type="number" min="1" value={step} onChange={(e) => setStep(Number(e.target.value) || 1)} />
      </label>
      <div>
        <button id="dec" disabled={count === MIN} onClick={() => setCount((c) => clamp(c - step))}>−</button>
        <button id="inc" disabled={count === MAX} onClick={() => setCount((c) => clamp(c + step))}>+</button>
        <button id="reset" onClick={() => setCount(0)}>Reset</button>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Counter />);`,
    },
    tests: [
      { name: 'Starts at 0 with − disabled', code: `assert($('#count').textContent.trim() === '0', 'Expected 0, got ' + $('#count').textContent);
assert($('#dec').disabled, 'The − button should be disabled at 0');` },
      { name: '+ adds the step', code: `click('#inc'); await tick(); click('#inc'); await tick(); click('#inc'); await tick();
assert($('#count').textContent.trim() === '3', 'Expected 3, got ' + $('#count').textContent);` },
      { name: 'A bigger step is clamped at 10', code: `type('#step', 4); await tick();
click('#inc'); await tick();
assert($('#count').textContent.trim() === '7', 'With step 4, 3 + 4 should be 7, got ' + $('#count').textContent);
click('#inc'); await tick();
assert($('#count').textContent.trim() === '10', '7 + 4 should be clamped to 10, got ' + $('#count').textContent);
assert($('#inc').disabled, 'The + button should be disabled at 10');` },
      { name: 'Reset goes back to 0', code: `click('#reset'); await tick();
assert($('#count').textContent.trim() === '0', 'Expected 0 after reset');` },
    ],
  },
  {
    id: 'react-cart',
    track: 'build',
    kind: 'code',
    framework: 'react',
    title: 'React: Shopping Cart',
    difficulty: 'Medium',
    minutes: 30,
    brief: [
      'Build a small shop in React. The <code>PRODUCTS</code> list is in the starter code.',
      'Each product has an add button <code>#add-apple</code>, <code>#add-bread</code> or <code>#add-milk</code>. Inside <code>#cart</code>, show each product that is in the cart as an <code>&lt;li class="cart-item"&gt;</code> reading like <code>Apple × 2</code>, with a <code>#remove-apple</code> button that removes one.',
      'When the cart is empty, <code>#cart</code> shows <code>&lt;p id="empty"&gt;Your cart is empty&lt;/p&gt;</code>. <code>#total</code> always shows the total, such as <code>$3.25</code>.',
    ],
    thinkPrompt: 'What is the smallest piece of state that describes the cart? Write its shape, for example with an example value after adding 2 apples and 1 bread.',
    hints: [
      'You don\'t need to store the total or the list of cart items. They can be calculated from the quantities.',
      'Store quantities by id: { apple: 2, bread: 1 }. Never change state in place: build a new object with {...cart} and set that.',
      'add: setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 })). remove: copy, subtract 1, delete the key when it reaches 0. total = items.reduce((s, p) => s + p.price * cart[p.id], 0).',
    ],
    takeaway: 'Store the minimum (quantities by id) and derive the rest (items, total). Update state with new objects, never by changing the old ones: that is what makes React re-render correctly.',
    tabs: ['js', 'css', 'html'],
    starter: {
      html: ROOT_HTML,
      css: CARD_CSS + `\nul { list-style: none; padding: 0; } li { padding: 4px 0; }`,
      js: `import { useState } from 'react';
import { createRoot } from 'react-dom/client';

const PRODUCTS = [
  { id: 'apple', name: 'Apple', price: 0.5 },
  { id: 'bread', name: 'Bread', price: 2.25 },
  { id: 'milk', name: 'Milk', price: 1.1 },
];

function Shop() {
  // Your state here
  return <div className="card">TODO</div>;
}

createRoot(document.getElementById('root')).render(<Shop />);
`,
    },
    solution: {
      html: '',
      css: '',
      js: `import { useState } from 'react';
import { createRoot } from 'react-dom/client';

const PRODUCTS = [
  { id: 'apple', name: 'Apple', price: 0.5 },
  { id: 'bread', name: 'Bread', price: 2.25 },
  { id: 'milk', name: 'Milk', price: 1.1 },
];

function Shop() {
  const [cart, setCart] = useState({}); // id -> quantity

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const remove = (id) =>
    setCart((c) => {
      const next = { ...c, [id]: c[id] - 1 };
      if (next[id] <= 0) delete next[id];
      return next;
    });

  const items = PRODUCTS.filter((p) => cart[p.id]);
  const total = items.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  return (
    <div className="card">
      <h2>Shop</h2>
      <ul>
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            {p.name} \${p.price.toFixed(2)} <button id={'add-' + p.id} onClick={() => add(p.id)}>Add</button>
          </li>
        ))}
      </ul>
      <h2>Cart</h2>
      <div id="cart">
        {items.length === 0 ? (
          <p id="empty">Your cart is empty</p>
        ) : (
          <ul>
            {items.map((p) => (
              <li key={p.id} className="cart-item">
                {p.name} × {cart[p.id]} <button id={'remove-' + p.id} onClick={() => remove(p.id)}>−</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p>Total: <strong id="total">\${total.toFixed(2)}</strong></p>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Shop />);`,
    },
    tests: [
      { name: 'Starts empty', code: `assert(document.querySelector('#cart #empty'), 'Expected #empty inside #cart');
assert($('#total').textContent.trim() === '$0.00', 'Expected $0.00, got ' + $('#total').textContent);` },
      { name: 'Adding items updates the cart and total', code: `click('#add-apple'); await tick(); click('#add-apple'); await tick(); click('#add-bread'); await tick();
const items = [...document.querySelectorAll('#cart li.cart-item')].map((li) => li.textContent);
assert(items.length === 2, 'Expected 2 cart lines, got ' + JSON.stringify(items));
assert(items[0].includes('Apple × 2'), 'Expected "Apple × 2", got ' + JSON.stringify(items[0]));
assert(!document.querySelector('#empty'), '#empty should be gone');
assert($('#total').textContent.trim() === '$3.25', 'Expected $3.25, got ' + $('#total').textContent);` },
      { name: 'Removing decreases, then removes the line', code: `click('#remove-apple'); await tick();
assert($('#total').textContent.trim() === '$2.75', 'Expected $2.75, got ' + $('#total').textContent);
click('#remove-apple'); await tick();
const items = [...document.querySelectorAll('#cart li.cart-item')].map((li) => li.textContent);
assert(items.length === 1 && items[0].includes('Bread'), 'Only Bread should be left, got ' + JSON.stringify(items));` },
      { name: 'Back to empty, and prices with cents add up', code: `click('#remove-bread'); await tick();
assert(document.querySelector('#empty'), 'Cart should show #empty again');
click('#add-milk'); await tick(); click('#add-milk'); await tick(); click('#add-milk'); await tick();
assert($('#total').textContent.trim() === '$3.30', '3 × $1.10 should show $3.30, got ' + $('#total').textContent);` },
    ],
  },
  {
    id: 'react-signup-form',
    track: 'build',
    kind: 'code',
    framework: 'react',
    title: 'React: Sign-Up Form with Validation',
    difficulty: 'Hard',
    minutes: 40,
    brief: [
      'Forms are where apps meet messy humans. Build a sign-up form that gives helpful errors at the right moment.',
      'Write <code>validate({ email, password, confirm })</code>, which returns an object with an error message for each invalid field and <strong>no key</strong> for valid fields. Rules: the email has text before an <code>@</code>, a <code>.</code> somewhere after it, and doesn\'t end with <code>.</code>; the password has at least 8 characters; confirm equals the password and is not empty.',
      'The form has inputs <code>#email</code>, <code>#password</code> and <code>#confirm</code>, error paragraphs <code>#email-error</code>, <code>#password-error</code> and <code>#confirm-error</code>, and a <code>#submit</code> button.',
      'Show <strong>no errors</strong> until the first submit. After that, errors update live as the user types. A valid submit replaces the form with <code>&lt;p id="success"&gt;Welcome, sam@example.com!&lt;/p&gt;</code>.',
    ],
    thinkPrompt: 'Why is showing errors before the user has submitted annoying? What state do you need to decide WHEN to show errors, separately from WHAT the errors are?',
    hints: [
      'Separate the "what" from the "when": validate() always calculates the errors; a boolean like submitted decides whether to show them.',
      'Keep the form in one state object { email, password, confirm } and call validate(form) on every render. On submit: preventDefault(), setSubmitted(true), and only if there are no errors setDone(true).',
      'const errors = validate(form); const show = (f) => (submitted ? errors[f] || "" : ""); <p id="email-error">{show("email")}</p>. Email check: const at = email.indexOf("@"); invalid if at < 1 || email.indexOf(".", at) === -1 || email.endsWith(".").',
    ],
    takeaway: 'Separating the rules (a pure validate function) from the timing (UI state) makes forms easy to test and pleasant to use. This pattern scales to any form library.',
    tabs: ['js', 'css', 'html'],
    starter: {
      html: ROOT_HTML,
      css: CARD_CSS + `\nlabel { display: block; margin-top: 10px; } input { width: 100%; padding: 6px; box-sizing: border-box; }
.error { color: #c0392b; font-size: .85rem; min-height: 1em; margin: 2px 0; }`,
      js: `import { useState } from 'react';
import { createRoot } from 'react-dom/client';

function validate({ email, password, confirm }) {
  const errors = {};
  // add a message for each invalid field
  return errors;
}

function SignUp() {
  return <form className="card">TODO</form>;
}

createRoot(document.getElementById('root')).render(<SignUp />);
`,
    },
    solution: {
      html: '',
      css: '',
      js: `import { useState } from 'react';
import { createRoot } from 'react-dom/client';

function validate({ email, password, confirm }) {
  const errors = {};
  const at = email.indexOf('@');
  if (at < 1 || email.indexOf('.', at) === -1 || email.endsWith('.')) errors.email = 'Enter a valid email address';
  if (password.length < 8) errors.password = 'Use at least 8 characters';
  if (confirm === '') errors.confirm = 'Please confirm your password';
  else if (confirm !== password) errors.confirm = 'Passwords do not match';
  return errors;
}

function SignUp() {
  const [form, setForm] = useState({ email: '', password: '', confirm: '' });
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);

  const errors = validate(form);
  const show = (field) => (submitted ? errors[field] || '' : '');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) setDone(true);
  };

  if (done) return <p id="success" className="card">Welcome, {form.email}!</p>;

  return (
    <form className="card" onSubmit={onSubmit} noValidate>
      <label>Email <input id="email" name="email" value={form.email} onChange={change} /></label>
      <p id="email-error" className="error">{show('email')}</p>
      <label>Password <input id="password" name="password" type="password" value={form.password} onChange={change} /></label>
      <p id="password-error" className="error">{show('password')}</p>
      <label>Confirm <input id="confirm" name="confirm" type="password" value={form.confirm} onChange={change} /></label>
      <p id="confirm-error" className="error">{show('confirm')}</p>
      <button id="submit" type="submit">Sign up</button>
    </form>
  );
}

createRoot(document.getElementById('root')).render(<SignUp />);`,
    },
    tests: [
      { name: 'validate() returns only the invalid fields', code: `assert(typeof validate === 'function', 'validate is not defined');
const keys = (v) => Object.keys(validate(v)).sort().join(',');
assert(keys({ email: 'sam@example.com', password: '12345678', confirm: '12345678' }) === '', 'A valid form should have no errors');
for (const bad of ['sam@', 'sam.example.com', '@example.com', 'sam@example.']) {
  assert(keys({ email: bad, password: '12345678', confirm: '12345678' }) === 'email', bad + ' should be an invalid email');
}
assert(keys({ email: 'a@b.co', password: 'short', confirm: 'short' }) === 'password', 'A short password should be invalid');
assert(keys({ email: 'a@b.co', password: '12345678', confirm: '' }) === 'confirm', 'An empty confirm should be invalid');` },
      { name: 'No errors are shown before submitting', code: `type('#email', 'x'); await tick();
for (const id of ['#email-error', '#password-error', '#confirm-error']) {
  assert($(id).textContent.trim() === '', id + ' should be empty before the first submit');
}` },
      { name: 'Submitting shows errors, and they update live', code: `click('#submit'); await tick();
assert(!document.querySelector('#success'), 'An invalid form must not succeed');
for (const id of ['#email-error', '#password-error', '#confirm-error']) {
  assert($(id).textContent.trim() !== '', id + ' should show a message after submitting');
}
type('#email', 'sam@example.com'); await tick();
assert($('#email-error').textContent.trim() === '', 'Fixing the email should clear its error immediately');
assert($('#password-error').textContent.trim() !== '', 'The password error should still show');` },
      { name: 'A valid form shows the welcome message', code: `type('#password', 'longenough1'); type('#confirm', 'different'); await tick();
click('#submit'); await tick();
assert(!document.querySelector('#success'), 'Mismatched passwords must not succeed');
type('#confirm', 'longenough1'); await tick();
click('#submit'); await tick();
assert(document.querySelector('#success'), 'Expected #success after a valid submit');
assert($('#success').textContent.trim() === 'Welcome, sam@example.com!', 'Got "' + $('#success').textContent + '"');` },
    ],
  },
];
