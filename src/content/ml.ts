import type { DesignTask, PythonTask, QuizTask } from './types';

export const mlTasks: (PythonTask | QuizTask | DesignTask)[] = [
  {
    id: 'ml-clean-scale',
    track: 'ml',
    kind: 'python',
    title: 'Clean & Scale Data',
    difficulty: 'Easy',
    minutes: 25,
    brief: [
      'Real ML is mostly data preparation. Write the basic tools yourself in plain Python, with no libraries.',
      '<code>mean(xs)</code> and <code>median(xs)</code>; for an even-length list the median is the mean of the two middle values.',
      '<code>fill_missing(xs)</code>: replace every <code>None</code> with the median of the other values. Return a new list.',
      '<code>min_max_scale(xs)</code>: map values to the range 0–1. If all values are equal, return all <code>0.0</code>.',
      '<code>z_scores(xs)</code>: <code>(x − mean) / std</code>, using the population standard deviation. If std is 0, return all <code>0.0</code>.',
    ],
    thinkPrompt: 'Why might you fill missing values with the median instead of the mean? Which inputs could make your scaling functions divide by zero?',
    hints: [
      'Write mean and median first; the other functions use them. Don\'t forget to sort a copy for the median.',
      'Median: s = sorted(xs); mid = len(s) // 2; if the length is even, average s[mid - 1] and s[mid]. Population std = sqrt(mean of squared differences from the mean).',
      'lo, hi = min(xs), max(xs); return [0.0] * len(xs) if hi == lo else [(x - lo) / (hi - lo) for x in xs]. Same guard for z-scores when std == 0.',
    ],
    takeaway: 'Libraries like scikit-learn do this for you, but knowing what scaling does (and where it can divide by zero) is what lets you spot bugs in real pipelines.',
    starter: String.raw`def mean(xs):
    pass


def median(xs):
    pass


def fill_missing(xs):
    pass


def min_max_scale(xs):
    pass


def z_scores(xs):
    pass


print(fill_missing([3, None, 1, 100]))
`,
    solution: String.raw`import math


def mean(xs):
    return sum(xs) / len(xs)


def median(xs):
    s = sorted(xs)
    mid = len(s) // 2
    return s[mid] if len(s) % 2 else (s[mid - 1] + s[mid]) / 2


def fill_missing(xs):
    known = [x for x in xs if x is not None]
    m = median(known)
    return [m if x is None else x for x in xs]


def min_max_scale(xs):
    lo, hi = min(xs), max(xs)
    if hi == lo:
        return [0.0] * len(xs)
    return [(x - lo) / (hi - lo) for x in xs]


def z_scores(xs):
    m = mean(xs)
    std = math.sqrt(sum((x - m) ** 2 for x in xs) / len(xs))
    if std == 0:
        return [0.0] * len(xs)
    return [(x - m) / std for x in xs]
`,
    tests: [
      { name: 'mean and median', code: String.raw`assert approx(mean([1, 2, 3, 10]), 4.0)
assert median([5, 1, 3]) == 3, f"median([5, 1, 3]) gave {median([5, 1, 3])}"
assert median([10, 1, 4, 3]) == 3.5, f"median of an even-length list gave {median([10, 1, 4, 3])}"
data = [5, 1, 3]
median(data)
assert data == [5, 1, 3], "median must not reorder the caller's list"` },
      { name: 'fill_missing uses the median of known values', code: String.raw`got = fill_missing([3, None, 1, 100])
assert got == [3, 3, 1, 100], f"got {got} (the median of 3, 1, 100 is 3)"
original = [None, 2, 4]
fill_missing(original)
assert original == [None, 2, 4], "fill_missing must return a new list"` },
      { name: 'min_max_scale maps to 0..1', code: String.raw`got = min_max_scale([10, 20, 15, 30])
assert all(approx(a, b) for a, b in zip(got, [0.0, 0.5, 0.25, 1.0])), f"got {got}"
assert min_max_scale([7, 7, 7]) == [0.0, 0.0, 0.0], "Equal values should scale to 0.0, not divide by zero"` },
      { name: 'z_scores use the population std', code: String.raw`got = z_scores([2, 4, 4, 4, 5, 5, 7, 9])
want = [-1.5, -0.5, -0.5, -0.5, 0.0, 0.0, 1.0, 2.0]
assert all(approx(a, b) for a, b in zip(got, want)), f"got {got}"
assert z_scores([3, 3]) == [0.0, 0.0], "std of 0 should give zeros"` },
    ],
  },
  {
    id: 'ml-knn',
    track: 'ml',
    kind: 'python',
    title: 'k-Nearest Neighbours from Scratch',
    difficulty: 'Medium',
    minutes: 35,
    brief: [
      'k-NN is the simplest classifier: to label a new point, look at the k closest known points and take a vote.',
      '<code>distance(a, b)</code>: Euclidean distance between two tuples of numbers.',
      '<code>knn_predict(train, point, k)</code>: <code>train</code> is a list of <code>(features, label)</code>. Find the k nearest examples and return the most common label. <strong>Tie-break:</strong> among the tied labels, pick the one whose nearest example is closest.',
      '<code>accuracy(train, test, k)</code>: the share of <code>test</code> examples (same format) that knn_predict labels correctly.',
    ],
    thinkPrompt: 'Predict: with k = 1, what accuracy would you get if you tested on the training data itself? Why is that a misleading number?',
    hints: [
      'Steps: compute the distance to every training example, sort by distance, take the first k, count the labels.',
      'sorted(train, key=lambda ex: distance(ex[0], point))[:k]. Count with a dict or collections.Counter. For ties, walk the neighbours in order and return the first label that is among the tied ones.',
      'counts = Counter(label for _, label in nearest); best = max(counts.values()); tied = {l for l, c in counts.items() if c == best}; return next(label for _, label in nearest if label in tied)',
    ],
    takeaway: 'You just built a real ML model in about 15 lines. Note that k-NN "learns" nothing: it memorises. That is why testing on training data is meaningless: with k = 1 it would score 100%.',
    starter: String.raw`def distance(a, b):
    pass


def knn_predict(train, point, k):
    pass


def accuracy(train, test, k):
    pass


train = [((1, 1), "red"), ((1, 2), "red"), ((5, 5), "blue"), ((6, 5), "blue")]
print(knn_predict(train, (2, 2), 3))
`,
    solution: String.raw`import math
from collections import Counter


def distance(a, b):
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def knn_predict(train, point, k):
    nearest = sorted(train, key=lambda ex: distance(ex[0], point))[:k]
    counts = Counter(label for _, label in nearest)
    best = max(counts.values())
    tied = {label for label, c in counts.items() if c == best}
    return next(label for _, label in nearest if label in tied)


def accuracy(train, test, k):
    correct = sum(1 for features, label in test if knn_predict(train, features, k) == label)
    return correct / len(test)
`,
    tests: [
      { name: 'distance is Euclidean', code: String.raw`assert approx(distance((0, 0), (3, 4)), 5.0), f"distance((0,0),(3,4)) gave {distance((0, 0), (3, 4))}"
assert approx(distance((1, 2, 3), (1, 2, 3)), 0.0)
assert approx(distance((1, 1, 1), (2, 2, 2)), 3 ** 0.5)` },
      { name: 'knn_predict takes a majority vote', code: String.raw`train = [((1, 1), "red"), ((1, 2), "red"), ((2, 1), "red"), ((5, 5), "blue"), ((6, 5), "blue"), ((5, 6), "blue")]
assert knn_predict(train, (2, 2), 3) == "red"
assert knn_predict(train, (5, 4), 3) == "blue"
assert knn_predict(train, (4, 4), 5) == "blue", "With k=5 near (4,4): 3 blue vs 2 red"` },
      { name: 'Ties go to the closest label', code: String.raw`train = [((0, 0), "a"), ((3, 0), "b"), ((10, 0), "a"), ((11, 0), "b")]
got = knn_predict(train, (1, 0), 2)
assert got == "a", f"1 'a' and 1 'b': 'a' is closer, so expected 'a', got {got}"
got = knn_predict(train, (2.5, 0), 4)
assert got == "b", f"2 vs 2 tie: the closest is 'b' at 3, got {got}"` },
      { name: 'accuracy on a test set', code: String.raw`train = [((1, 1), "red"), ((1, 2), "red"), ((5, 5), "blue"), ((6, 5), "blue")]
test = [((2, 1), "red"), ((5, 6), "blue"), ((4, 4), "red"), ((0, 0), "red")]
assert approx(accuracy(train, test, 1), 0.75), f"got {accuracy(train, test, 1)}"` },
    ],
  },
  {
    id: 'ml-metrics',
    track: 'ml',
    kind: 'python',
    title: 'Evaluate a Classifier Honestly',
    difficulty: 'Medium',
    minutes: 30,
    brief: [
      'A model claims <strong>99% accuracy</strong> at catching fraud. Is it any good? Build the metrics that answer that question.',
      '<code>confusion(y_true, y_pred, positive=1)</code> returns a dict with <code>tp</code>, <code>fp</code>, <code>fn</code> and <code>tn</code>.',
      '<code>accuracy</code>, <code>precision</code>, <code>recall</code> and <code>f1</code>, each taking <code>(y_true, y_pred, positive=1)</code>. If a formula would divide by zero, return <code>0.0</code>.',
      'Finally, set the variable <code>lazy_recall</code> to the recall of a "model" that always predicts 0, on data where 1 in 100 cases is fraud.',
    ],
    thinkPrompt: 'Imagine 1,000 transactions with 10 frauds, and a model that always says "not fraud". Work out its accuracy and how many frauds it catches before you code.',
    hints: [
      'Build confusion() first. Every other metric is a small formula using its four counts.',
      'precision = tp / (tp + fp): of the cases flagged, how many were right? recall = tp / (tp + fn): of the real positives, how many were caught? f1 = 2pr / (p + r).',
      'For lazy_recall: y_true = [1] + [0] * 99; y_pred = [0] * 100; lazy_recall = recall(y_true, y_pred). That gives 0.0, while accuracy is 0.99.',
    ],
    takeaway: 'Accuracy hides failure when classes are imbalanced. Always ask "what are the precision and recall on the class I care about?" A 99%-accurate model can catch 0% of the fraud.',
    starter: String.raw`def confusion(y_true, y_pred, positive=1):
    pass


def accuracy(y_true, y_pred, positive=1):
    pass


def precision(y_true, y_pred, positive=1):
    pass


def recall(y_true, y_pred, positive=1):
    pass


def f1(y_true, y_pred, positive=1):
    pass


lazy_recall = None
`,
    solution: String.raw`def confusion(y_true, y_pred, positive=1):
    c = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        if p == positive:
            c["tp" if t == positive else "fp"] += 1
        else:
            c["fn" if t == positive else "tn"] += 1
    return c


def _div(a, b):
    return a / b if b else 0.0


def accuracy(y_true, y_pred, positive=1):
    c = confusion(y_true, y_pred, positive)
    return _div(c["tp"] + c["tn"], len(y_true))


def precision(y_true, y_pred, positive=1):
    c = confusion(y_true, y_pred, positive)
    return _div(c["tp"], c["tp"] + c["fp"])


def recall(y_true, y_pred, positive=1):
    c = confusion(y_true, y_pred, positive)
    return _div(c["tp"], c["tp"] + c["fn"])


def f1(y_true, y_pred, positive=1):
    p, r = precision(y_true, y_pred, positive), recall(y_true, y_pred, positive)
    return _div(2 * p * r, p + r)


y_true = [1] + [0] * 99
y_pred = [0] * 100
lazy_recall = recall(y_true, y_pred)
`,
    tests: [
      { name: 'confusion counts all four cells', code: String.raw`yt = [1, 1, 1, 0, 0, 0, 0, 1]
yp = [1, 0, 1, 1, 0, 0, 0, 0]
got = confusion(yt, yp)
assert got == {"tp": 2, "fp": 1, "fn": 2, "tn": 3}, f"got {got}"
got = confusion(["cat", "dog", "cat"], ["cat", "cat", "dog"], positive="cat")
assert got == {"tp": 1, "fp": 1, "fn": 1, "tn": 0}, f"With positive='cat' got {got}"` },
      { name: 'accuracy, precision, recall, f1', code: String.raw`yt = [1, 1, 1, 0, 0, 0, 0, 1]
yp = [1, 0, 1, 1, 0, 0, 0, 0]
assert approx(accuracy(yt, yp), 5 / 8), f"accuracy gave {accuracy(yt, yp)}"
assert approx(precision(yt, yp), 2 / 3), f"precision gave {precision(yt, yp)}"
assert approx(recall(yt, yp), 0.5), f"recall gave {recall(yt, yp)}"
assert approx(f1(yt, yp), 4 / 7), f"f1 gave {f1(yt, yp)}"` },
      { name: 'No division by zero', code: String.raw`assert precision([1, 0], [0, 0]) == 0.0, "No positive predictions: precision should be 0.0"
assert recall([0, 0], [1, 0]) == 0.0, "No real positives: recall should be 0.0"
assert f1([1, 0], [0, 0]) == 0.0` },
      { name: 'The 99%-accurate model catches nothing', code: String.raw`assert lazy_recall == 0.0, f"lazy_recall should be 0.0, got {lazy_recall}"` },
    ],
  },
  {
    id: 'ml-linear-regression',
    track: 'ml',
    kind: 'python',
    title: 'Linear Regression with Gradient Descent',
    difficulty: 'Hard',
    minutes: 45,
    brief: [
      'Train your first model the way neural networks are trained: by repeatedly nudging the parameters downhill on the error.',
      'The model is <code>y = w·x + b</code>. Write <code>predict(w, b, x)</code> and <code>mse(w, b, xs, ys)</code> (the mean squared error).',
      '<code>step(w, b, xs, ys, lr)</code> does <strong>one</strong> gradient-descent update and returns the new <code>(w, b)</code>. The gradients of MSE are <code>dw = (2/n)·Σ(pred − y)·x</code> and <code>db = (2/n)·Σ(pred − y)</code>.',
      '<code>fit(xs, ys, lr=0.01, epochs=1000)</code> starts from <code>w = b = 0</code> and calls step repeatedly, then returns <code>(w, b)</code>.',
    ],
    thinkPrompt: 'In your own words: what does the learning rate control? Predict what happens if it is far too large.',
    hints: [
      'Do predict and mse first, and check that mse is 0 when the line fits the data perfectly.',
      'In step: compute every error = predict(w, b, x) − y. dw is the mean of 2·error·x, db is the mean of 2·error. Then w − lr·dw, b − lr·db.',
      'errors = [predict(w, b, x) - y for x, y in zip(xs, ys)]; n = len(xs); dw = 2 / n * sum(e * x for e, x in zip(errors, xs)); db = 2 / n * sum(errors); return w - lr * dw, b - lr * db',
    ],
    takeaway: 'Gradient descent (measure the error, compute which way is downhill, take a small step) is the same loop that trains huge neural networks. The learning rate is a trade-off: too small is slow, too big blows up.',
    starter: String.raw`def predict(w, b, x):
    pass


def mse(w, b, xs, ys):
    pass


def step(w, b, xs, ys, lr):
    pass


def fit(xs, ys, lr=0.01, epochs=1000):
    pass


xs = [0, 1, 2, 3, 4, 5]
ys = [2 * x + 1 for x in xs]
print(fit(xs, ys, lr=0.05, epochs=2000))
`,
    solution: String.raw`def predict(w, b, x):
    return w * x + b


def mse(w, b, xs, ys):
    return sum((predict(w, b, x) - y) ** 2 for x, y in zip(xs, ys)) / len(xs)


def step(w, b, xs, ys, lr):
    n = len(xs)
    errors = [predict(w, b, x) - y for x, y in zip(xs, ys)]
    dw = 2 / n * sum(e * x for e, x in zip(errors, xs))
    db = 2 / n * sum(errors)
    return w - lr * dw, b - lr * db


def fit(xs, ys, lr=0.01, epochs=1000):
    w, b = 0.0, 0.0
    for _ in range(epochs):
        w, b = step(w, b, xs, ys, lr)
    return w, b
`,
    tests: [
      { name: 'predict and mse', code: String.raw`assert predict(2, 1, 3) == 7, f"predict(2, 1, 3) gave {predict(2, 1, 3)}"
assert approx(mse(1, 0, [1, 2], [2, 4]), 2.5), f"mse gave {mse(1, 0, [1, 2], [2, 4])}"
assert mse(2, 1, [0, 1, 2], [1, 3, 5]) == 0, "A perfect fit should have an MSE of 0"` },
      { name: 'One gradient step', code: String.raw`w, b = step(0, 0, [1, 2], [2, 4], 0.1)
assert approx(w, 1.0) and approx(b, 0.6), f"Expected (1.0, 0.6), got {(w, b)}"` },
      { name: 'fit recovers y = 2x + 1', code: String.raw`xs = [0, 1, 2, 3, 4, 5]
ys = [2 * x + 1 for x in xs]
w, b = fit(xs, ys, lr=0.05, epochs=2000)
assert approx(w, 2, 0.05) and approx(b, 1, 0.05), f"Expected about (2, 1), got {(w, b)}"` },
      { name: 'Training lowers the error', code: String.raw`xs = [1, 2, 3, 4]
ys = [3.1, 4.9, 7.2, 8.8]
w, b = fit(xs, ys, lr=0.02, epochs=500)
assert mse(w, b, xs, ys) < 0.1 * mse(0, 0, xs, ys), "After training, the error should be much lower than at the start"` },
    ],
  },
  {
    id: 'ml-spot-mistakes',
    track: 'ml',
    kind: 'quiz',
    title: 'Spot the ML Mistakes',
    difficulty: 'Medium',
    minutes: 20,
    brief: [
      'An ML model can look great on paper and fail in the real world. Each scenario hides a classic mistake. Find it.',
    ],
    thinkPrompt: 'For each scenario, write one sentence: what would you ask the team before trusting their result?',
    hints: [
      'Ask: did any information from the test data leak into training? And does the metric match what matters in the real world?',
      'Scenario A: the order of scaling and splitting. B: compare the training and test scores. C: think about class balance. D: think about how many times the test set was used.',
      'A = data leakage, B = overfitting, C = misleading accuracy (use recall or precision), D = test-set overfitting (use a validation set), E = recall matters most.',
    ],
    takeaway: 'Most ML failures are not about clever algorithms. They come from leakage, overfitting and the wrong metric. Asking "how was this measured?" is the critical-thinking skill of ML.',
    material: `A) A team scales all 10,000 rows (min-max), THEN splits them into train and test sets.

B) A decision tree scores 99% on training data and 61% on test data.

C) A fraud model scores 99.2% accuracy. Fraud is 0.8% of transactions.

D) A student tries 200 model settings, checks each one on the test set, and reports the best test score.

E) A cancer screening model: a missed cancer is far worse than a false alarm that leads to a second check.`,
    questions: [
      { type: 'choice', prompt: 'What is wrong in scenario A?', options: ['Nothing: scaling is harmless', 'Data leakage: the test set\'s min and max influenced how training data was scaled', 'They should have used z-scores', '10,000 rows is too few'], correct: [1], explain: 'Fit the scaler on the training data only, then apply it to the test data. Otherwise the test set is not truly unseen.' },
      { type: 'choice', prompt: 'What does scenario B most likely show?', options: ['Underfitting', 'Overfitting: it memorised the training data', 'A bug in the test set', 'An excellent model'], correct: [1], explain: 'A big gap between training and test scores is the classic sign of overfitting. Simplify the model, regularise it, or get more data.' },
      { type: 'number', prompt: 'In scenario C, what accuracy (in %) would a model that ALWAYS says "not fraud" get?', min: 99.2, max: 99.2, unit: '%', explain: 'With 0.8% fraud, always saying "not fraud" gives 99.2% accuracy, exactly the same as the model. The accuracy tells you nothing here.' },
      { type: 'choice', prompt: 'Which metrics would reveal whether scenario C\'s model is useful? (Select all that apply.)', options: ['Recall on the fraud class', 'Precision on the fraud class', 'Overall accuracy', 'Training time'], correct: [0, 1], explain: 'Recall: how much of the fraud is caught. Precision: how many alerts are real. Both are about the rare class.' },
      { type: 'choice', prompt: 'What is the problem in scenario D?', options: ['200 settings is not enough', 'Choosing based on the test set turns it into training data, so the reported score is too optimistic', 'They should have used accuracy', 'There is no problem'], correct: [1], explain: 'Tune on a separate validation set (or with cross-validation), and use the test set ONCE at the end.' },
      { type: 'choice', prompt: 'For scenario E, which metric should the team prioritise?', options: ['Precision', 'Recall (sensitivity)', 'Accuracy', 'Training speed'], correct: [1], explain: 'When missing a positive is costly, maximise recall, and accept more false alarms.' },
    ],
  },
  {
    id: 'ml-design-spam-filter',
    track: 'ml',
    kind: 'design',
    title: 'Design an ML Project: School Spam Filter',
    difficulty: 'Hard',
    minutes: 35,
    brief: [
      'Your school\'s message board is flooded with spam. Before anyone trains a model, design the <strong>whole ML project</strong>: what success means, where the data comes from, how you will evaluate it, and what can go wrong.',
      'No code. This is the thinking that decides whether an ML project succeeds.',
    ],
    thinkPrompt: 'Which is worse here: a spam message getting through, or a real student\'s message being hidden as spam? How should that change the design?',
    hints: [
      'Start with the cost of each kind of mistake, then choose a metric and a decision threshold that reflect it. Also plan a simple baseline (for example keyword rules) to beat.',
      'Labels: where do "spam / not spam" examples come from? Reports by moderators? Watch for bias and privacy. Evaluate on messages from a LATER time period than the training data, because spam changes.',
      'For example: metric = precision ≥ 99% on "spam" (rarely hide real messages) while maximising recall; send uncertain cases to human review; retrain monthly; give users an "appeal / not spam" button.',
    ],
    takeaway: 'The model is maybe 20% of an ML project. Defining success, getting honest labels, evaluating realistically and planning for mistakes are the other 80%.',
    fields: [
      { id: 'goal', label: 'Goal & success metric', placeholder: 'What exactly does success mean? Which mistake is worse?', minChars: 60 },
      { id: 'data', label: 'Data & labels', placeholder: 'Where do examples and labels come from? Privacy?', minChars: 60 },
      { id: 'approach', label: 'Baseline & model approach', placeholder: 'What is the simplest thing that could work? What features?', minChars: 60 },
      { id: 'evaluation', label: 'Evaluation plan', placeholder: 'How will you split the data? Which metrics and threshold?', minChars: 60 },
      { id: 'risks', label: 'Risks & monitoring', placeholder: 'Spammers adapt, bias, appeals, retraining…', minChars: 60 },
    ],
    rubric: [
      'I decided which error is worse and picked a metric that reflects it (not just accuracy)',
      'I planned a simple non-ML baseline to compare against',
      'I explained where labels come from and considered privacy',
      'My test data comes from a later time than my training data (or I explained why that matters)',
      'Uncertain cases go to human review, or users can appeal',
      'I planned for spammers adapting (monitoring and retraining)',
      'I considered fairness, for example non-native English speakers being flagged more often',
    ],
    reference: {
      goal: 'Hide spam without hiding real students\' posts. Hiding a real message is worse than missing a spam message.\nMetric: precision on "spam" of at least 99% (rarely wrong when hiding something), and as much recall as possible under that limit. Also track moderator hours saved.',
      data: '• Past posts that moderators removed as spam, plus a random sample of kept posts.\n• Have 2 moderators label 1,000 uncertain posts to check label quality.\n• Privacy: use message text only, no student IDs; get the school\'s approval; delete raw data after training.',
      approach: 'Baseline: keyword and link rules plus a rate limit (more than 5 posts a minute). Then a simple text classifier (bag of words + logistic regression) using features such as link count, new-account flag and repeated text. Only move to a bigger model if it beats the baseline clearly.',
      evaluation: '• Time-based split: train on Jan–Aug, validate on Sep, test on Oct (spam changes over time).\n• Report the precision/recall curve; choose the threshold for 99% precision on validation, then check it ONCE on test.\n• Compare with the baseline on the same test set.',
      risks: '• Spammers adapt: weekly dashboard of reports and appeals; retrain monthly.\n• Uncertain scores (0.5–0.9) go to a moderator queue instead of being hidden automatically.\n• A "not spam" appeal button; appeals become new labels.\n• Fairness: check the error rate for posts in other languages or by new students.',
    },
  },
];
