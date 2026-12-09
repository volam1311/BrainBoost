import type { PythonTask } from './types';

export const pythonTasks: PythonTask[] = [
  {
    id: 'py-grade-report',
    track: 'build',
    kind: 'python',
    title: 'Python: Grade Report',
    difficulty: 'Easy',
    minutes: 20,
    brief: [
      'A teacher wants a quick report from a gradebook. Build it in Python, one small function at a time.',
      '<code>average(scores)</code>: the mean of a list of numbers, or <code>0.0</code> for an empty list.',
      '<code>letter(avg)</code>: <code>"A"</code> for 90 and above, <code>"B"</code> 80+, <code>"C"</code> 70+, <code>"D"</code> 60+, otherwise <code>"F"</code>.',
      '<code>report(gradebook)</code>: takes a dict like <code>{"Ana": [90, 93], "Ben": [70, 75]}</code> and returns a list of lines like <code>"Ana: 91.5 (A)"</code> (average with 1 decimal), sorted from highest average to lowest. Ties are sorted by name A→Z.',
    ],
    thinkPrompt: 'Plan the three functions. Which function will report() call? How will you sort by two things at once (average descending, then name ascending)?',
    hints: [
      'Build and test the small functions first. report() should only combine them.',
      'sorted() takes a key function. Sorting by (-average, name) gives highest average first, and ties alphabetically.',
      'rows = sorted(gradebook.items(), key=lambda kv: (-average(kv[1]), kv[0])); return [f"{name}: {average(s):.1f} ({letter(average(s))})" for name, s in rows]',
    ],
    takeaway: 'Small, single-purpose functions are easy to test and to combine. Sorting by a tuple key is a neat trick for "sort by this, then by that".',
    starter: String.raw`def average(scores):
    pass


def letter(avg):
    pass


def report(gradebook):
    pass


print(report({"Ana": [90, 93], "Ben": [70, 75], "Cy": [88]}))
`,
    solution: String.raw`def average(scores):
    if not scores:
        return 0.0
    return sum(scores) / len(scores)


def letter(avg):
    for cutoff, grade in [(90, "A"), (80, "B"), (70, "C"), (60, "D")]:
        if avg >= cutoff:
            return grade
    return "F"


def report(gradebook):
    rows = sorted(gradebook.items(), key=lambda kv: (-average(kv[1]), kv[0]))
    return [f"{name}: {average(s):.1f} ({letter(average(s))})" for name, s in rows]
`,
    tests: [
      { name: 'average works, including an empty list', code: String.raw`assert average([90, 93]) == 91.5, f"average([90, 93]) gave {average([90, 93])}"
assert average([]) == 0.0, "average([]) should be 0.0"
assert approx(average([1, 2, 2]), 5 / 3)` },
      { name: 'letter uses the right cut-offs', code: String.raw`cases = {95: "A", 90: "A", 89.9: "B", 80: "B", 79.5: "C", 70: "C", 60: "D", 59.99: "F", 0: "F"}
for avg, want in cases.items():
    assert letter(avg) == want, f"letter({avg}) should be {want}, got {letter(avg)}"` },
      { name: 'report formats and sorts lines', code: String.raw`got = report({"Ben": [70, 75], "Ana": [90, 93], "Cy": [88]})
assert got == ["Ana: 91.5 (A)", "Cy: 88.0 (B)", "Ben: 72.5 (C)"], f"got {got}"` },
      { name: 'report breaks ties by name', code: String.raw`got = report({"Zed": [80], "Amy": [80], "Bo": []})
assert got == ["Amy: 80.0 (B)", "Zed: 80.0 (B)", "Bo: 0.0 (F)"], f"got {got}"` },
    ],
  },
  {
    id: 'py-bank-account',
    track: 'build',
    kind: 'python',
    title: 'Python: Bank Account Class',
    difficulty: 'Medium',
    minutes: 30,
    brief: [
      'Model a bank account with a Python <strong>class</strong>. Money code must refuse bad requests instead of failing silently.',
      '<code>BankAccount(owner, balance=0)</code> has <code>.owner</code>, <code>.balance</code> and <code>.history</code>, a list of tuples like <code>("deposit", 50)</code>.',
      '<code>deposit(amount)</code> and <code>withdraw(amount)</code> raise <code>ValueError</code> if the amount is not positive. <code>withdraw</code> also raises <code>ValueError</code> if there is not enough money. Failed operations change nothing.',
      '<code>transfer_to(other, amount)</code> moves money to another account, recording <code>("transfer_out", amount)</code> and <code>("transfer_in", amount)</code>. If it fails, <strong>neither</strong> account changes.',
    ],
    thinkPrompt: 'List every way a caller could misuse this class. For transfer_to, what is the danger if you take money out of one account and then something fails?',
    hints: [
      'Check everything first, then change state. If you change things and then raise an error, you can leave the accounts half-updated.',
      'Use raise ValueError("...") for bad input. In transfer_to, check the amount and the balance before touching either account.',
      'def transfer_to(self, other, amount): self._check(amount); if amount > self.balance: raise ValueError(...); self.balance -= amount; other.balance += amount; then append to both histories.',
    ],
    takeaway: 'Validate first, then change state, so an operation either fully happens or doesn\'t happen at all. This idea (atomicity) is the heart of banking systems and databases.',
    starter: String.raw`class BankAccount:
    def __init__(self, owner, balance=0):
        pass

    def deposit(self, amount):
        pass

    def withdraw(self, amount):
        pass

    def transfer_to(self, other, amount):
        pass


a = BankAccount("Ana", 100)
print(a.balance)
`,
    solution: String.raw`class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        self.history = []

    @staticmethod
    def _check(amount):
        if amount <= 0:
            raise ValueError("Amount must be positive")

    def deposit(self, amount):
        self._check(amount)
        self.balance += amount
        self.history.append(("deposit", amount))

    def withdraw(self, amount):
        self._check(amount)
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount
        self.history.append(("withdraw", amount))

    def transfer_to(self, other, amount):
        self._check(amount)
        if amount > self.balance:
            raise ValueError("Insufficient funds")
        self.balance -= amount
        other.balance += amount
        self.history.append(("transfer_out", amount))
        other.history.append(("transfer_in", amount))
`,
    tests: [
      { name: 'Creates an account', code: String.raw`a = BankAccount("Ana", 100)
assert a.owner == "Ana" and a.balance == 100 and a.history == [], "Check owner, balance and an empty history"
assert BankAccount("Ben").balance == 0, "The default balance should be 0"` },
      { name: 'Deposits and withdrawals are recorded', code: String.raw`a = BankAccount("Ana", 100)
a.deposit(50)
a.withdraw(30)
assert a.balance == 120, f"Balance should be 120, got {a.balance}"
assert a.history == [("deposit", 50), ("withdraw", 30)], f"History was {a.history}"` },
      { name: 'Bad amounts raise ValueError and change nothing', code: String.raw`a = BankAccount("Ana", 100)
for action, amount in [(a.deposit, 0), (a.deposit, -5), (a.withdraw, -1), (a.withdraw, 101)]:
    try:
        action(amount)
    except ValueError:
        pass
    else:
        raise AssertionError(f"{action.__name__}({amount}) should raise ValueError")
assert a.balance == 100 and a.history == [], "Failed operations must not change the account"` },
      { name: 'Transfers move money between accounts', code: String.raw`a, b = BankAccount("Ana", 100), BankAccount("Ben", 10)
a.transfer_to(b, 40)
assert (a.balance, b.balance) == (60, 50), f"Balances were {(a.balance, b.balance)}"
assert a.history[-1] == ("transfer_out", 40) and b.history[-1] == ("transfer_in", 40)` },
      { name: 'A failed transfer changes neither account', code: String.raw`a, b = BankAccount("Ana", 30), BankAccount("Ben", 10)
try:
    a.transfer_to(b, 50)
except ValueError:
    pass
else:
    raise AssertionError("Transferring more than the balance should raise ValueError")
assert (a.balance, b.balance) == (30, 10), f"Balances changed to {(a.balance, b.balance)}"
assert a.history == [] and b.history == [], "Histories must not change"` },
    ],
  },
  {
    id: 'py-debug-ratings',
    track: 'debug',
    kind: 'python',
    title: 'Python: The Rating Bugs',
    difficulty: 'Medium',
    minutes: 20,
    brief: [
      'A product-review script gives strange results: tags "leak" between calls, averages are always whole numbers, and the "top rated" list shows the worst products.',
      'Fix the functions so they match their docstrings. There are <strong>4 bugs</strong>, including two famous Python traps.',
    ],
    thinkPrompt: 'Before running anything: read each function and its docstring. Write down which lines you suspect, and what you predict add_tag("a") then add_tag("b") will return.',
    hints: [
      'Call add_tag twice in the output panel and print the results. Is the default list really new each time? Also compare 7 // 2 with 7 / 2.',
      'Default values are created ONCE when the function is defined, so use tags=None and make a new list inside. // is floor division. sorted() is ascending unless you ask otherwise. And what if ratings is empty?',
      'tags = [] if tags is None else tags; return sum(r) / len(r) if r else 0.0; sorted(..., key=..., reverse=True)',
    ],
    takeaway: 'Mutable default arguments and // versus / are two of Python\'s most common traps. Reading docstrings carefully, then testing edge cases (empty lists), catches most bugs.',
    starter: String.raw`def add_tag(tag, tags=[]):
    """Return a list of tags with tag added. Each call without tags starts a fresh list."""
    tags.append(tag)
    return tags


def average_rating(ratings):
    """Average of the ratings as a float. An empty list gives 0.0."""
    return sum(ratings) // len(ratings)


def top_rated(products, n=3):
    """products is a list of (name, ratings). Return the n names with the HIGHEST average, best first."""
    ranked = sorted(products, key=lambda p: average_rating(p[1]))
    return [name for name, _ in ranked[:n]]


print(add_tag("new"))
print(add_tag("sale"))
`,
    solution: String.raw`def add_tag(tag, tags=None):
    """Return a list of tags with tag added. Each call without tags starts a fresh list."""
    tags = [] if tags is None else tags
    tags.append(tag)
    return tags


def average_rating(ratings):
    """Average of the ratings as a float. An empty list gives 0.0."""
    return sum(ratings) / len(ratings) if ratings else 0.0


def top_rated(products, n=3):
    """products is a list of (name, ratings). Return the n names with the HIGHEST average, best first."""
    ranked = sorted(products, key=lambda p: average_rating(p[1]), reverse=True)
    return [name for name, _ in ranked[:n]]
`,
    tests: [
      { name: 'add_tag starts fresh every call', code: String.raw`first = add_tag("new")
second = add_tag("sale")
assert first == ["new"], f"first call gave {first}"
assert second == ["sale"], f"second call gave {second}. Is the default list shared?"
assert add_tag("x", ["a"]) == ["a", "x"], "Passing a list should append to it"` },
      { name: 'average_rating returns a precise float', code: String.raw`assert approx(average_rating([4, 5]), 4.5), f"average_rating([4, 5]) gave {average_rating([4, 5])}"
assert approx(average_rating([1, 2, 2]), 5 / 3)` },
      { name: 'average_rating handles no ratings', code: String.raw`assert average_rating([]) == 0.0, "An empty list should give 0.0"` },
      { name: 'top_rated lists the best first', code: String.raw`products = [("Mug", [3, 4]), ("Lamp", [5, 5, 4]), ("Pen", [2]), ("Desk", [4, 5]), ("New", [])]
got = top_rated(products, 3)
assert got == ["Lamp", "Desk", "Mug"], f"got {got}"` },
    ],
  },
];
