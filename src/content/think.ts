import type { QuizTask } from './types';

export const thinkTasks: QuizTask[] = [
  {
    id: 'audit-ai-answer',
    track: 'think',
    kind: 'quiz',
    title: 'Audit a Confident AI Answer',
    difficulty: 'Easy',
    minutes: 15,
    brief: [
      'Someone asked a chatbot for money advice and got a confident, friendly answer. Some of it is right and some of it is badly wrong.',
      'Your job: check every claim yourself. Sounding confident is not evidence.',
    ],
    thinkPrompt: 'Read the answer. For each numbered claim, write "OK", "wrong" or "unsure" and say why in a few words. Do this before seeing the questions.',
    hints: [
      'Recompute the numbers yourself. Does interest earn interest? What is 50% of a bigger number compared with 50% of a smaller one?',
      'Compound growth: 1000 × 1.05^10. For claim 3, start with $100 and apply +50%, then −50%.',
      'Claims 1, 3 and 4 are wrong. 1.05^10 ≈ 1.629. 100 → 150 → 75. Twelve people with a correlation proves nothing about cause.',
    ],
    takeaway: 'AI text is fluent whether or not it is right. Check numbers by recomputing them, and check claims about cause by asking how the evidence was collected.',
    material: `Q: I have $1,000. Should I put it in a savings account at 5% a year?

AI: Great question! Here's everything you need to know:

1. At 5% interest compounded yearly, after 10 years you'll have exactly $1,500, since 5% × 10 years = 50%.
2. Your money doubles in about 14 years at 5% (Rule of 72: 72 ÷ 5 ≈ 14).
3. Stocks are better anyway: if a stock rises 50% one year and falls 50% the next, you're back where you started, so there's no real risk.
4. A study of 12 people found that savers are happier, which proves saving money causes happiness.
5. Inflation matters: if prices rise 3% a year, your real growth is only about 2% a year.`,
    questions: [
      { type: 'choice', prompt: 'Which claims are WRONG? (Select all that apply.)', options: ['Claim 1 (exactly $1,500)', 'Claim 2 (Rule of 72)', 'Claim 3 (+50% then −50%)', 'Claim 4 (study of 12 people)', 'Claim 5 (inflation)'], correct: [0, 2, 3], explain: 'Claims 2 and 5 are good approximations. Claim 1 ignores compounding, claim 3 is arithmetic that fails, and claim 4 confuses correlation with cause using a tiny sample.' },
      { type: 'number', prompt: 'How much will $1,000 really be worth after 10 years at 5%, compounded yearly?', min: 1620, max: 1640, unit: '$', explain: '1000 × 1.05^10 ≈ $1,628.89. Interest earns interest.' },
      { type: 'number', prompt: 'A $1,000 stock rises 50%, then falls 50%. What is it worth now?', min: 750, max: 750, unit: '$', explain: '1000 → 1500 → 750. The 50% fall is taken from a bigger number.' },
      { type: 'choice', prompt: 'What is the BEST criticism of claim 4?', options: ['Happiness cannot be measured at all', 'Twelve people is far too few, and a correlation does not show that one thing causes the other', 'The AI should have cited the authors', 'Savers are actually less happy'], correct: [1], explain: 'Maybe happier people find it easier to save, or both depend on income. A tiny sample makes it weaker still.' },
    ],
  },
  {
    id: 'ad-fallacies',
    track: 'think',
    kind: 'quiz',
    title: 'Spot the Fallacies in an Ad',
    difficulty: 'Easy',
    minutes: 12,
    brief: [
      'Ads, social media posts and even AI answers use persuasion tricks that sound reasonable. Name the trick in each line.',
    ],
    thinkPrompt: 'For each line (a) to (e), explain in your own words why it does not actually prove that the gummies work.',
    hints: [
      'Ask of each line: what is the real evidence here? Is it about the product, or about something else (a person, a crowd, a feeling)?',
      'Your options are: authority, popularity, only two choices, "after this, so because of this", and "natural means safe".',
      '(a) authority, (b) bandwagon, (c) false dilemma, (d) post hoc, (e) appeal to nature. They are in the same order as the options.',
    ],
    takeaway: 'Once you can name a trick, it loses most of its power. These same patterns show up in politics, marketing and viral posts.',
    material: `🔥 NeuroMax Focus Gummies 🔥

(a) "Dr. Mike, a top fitness influencer, says these are the only gummies he trusts."
(b) "Over 1 million bottles sold. That many people can't be wrong!"
(c) "Either you take NeuroMax, or you accept falling behind at work forever."
(d) "I started NeuroMax in March and got promoted in April. It works!"
(e) "It's 100% natural, so it's completely safe."`,
    questions: [
      { type: 'choice', prompt: '(a) "Dr. Mike, a top fitness influencer…"', options: ['Appeal to authority (wrong kind of expert)', 'Bandwagon', 'False dilemma', 'Post hoc', 'Appeal to nature'], correct: [0], explain: 'Being famous, or a doctor in another field, is not evidence about how this product works.' },
      { type: 'choice', prompt: '(b) "Over 1 million bottles sold…"', options: ['Appeal to authority', 'Bandwagon (popularity)', 'False dilemma', 'Post hoc', 'Appeal to nature'], correct: [1], explain: 'Popularity shows good marketing, not that the product works.' },
      { type: 'choice', prompt: '(c) "Either you take NeuroMax, or…"', options: ['Appeal to authority', 'Bandwagon', 'False dilemma', 'Post hoc', 'Appeal to nature'], correct: [2], explain: 'There are many other options: sleep, practice, a different job…' },
      { type: 'choice', prompt: '(d) "…got promoted in April. It works!"', options: ['Appeal to authority', 'Bandwagon', 'False dilemma', 'Post hoc (after it, so because of it)', 'Appeal to nature'], correct: [3], explain: 'One thing following another does not show that the first caused the second.' },
      { type: 'choice', prompt: '(e) "100% natural, so completely safe."', options: ['Appeal to authority', 'Bandwagon', 'False dilemma', 'Post hoc', 'Appeal to nature'], correct: [4], explain: 'Many natural things are harmful (arsenic, hemlock). "Natural" does not mean safe.' },
      { type: 'choice', prompt: 'Which evidence would ACTUALLY show that the gummies improve focus?', options: ['More celebrity reviews', 'A randomised trial comparing the gummies with identical-looking placebo gummies', 'A bigger sales number', 'A money-back guarantee'], correct: [1], explain: 'Comparing against a placebo, with people assigned at random, separates the product\'s effect from expectation and coincidence.' },
    ],
  },
  {
    id: 'misleading-stats',
    track: 'think',
    kind: 'quiz',
    title: 'Misleading Charts & Statistics',
    difficulty: 'Medium',
    minutes: 20,
    brief: [
      'Numbers can be completely true and still mislead you. Work out what each one really says.',
    ],
    thinkPrompt: 'Look at the chart. What is your gut feeling about how much better Brand B is? Write it down. Then write what you would check before believing that feeling.',
    hints: [
      'Look at where the chart\'s axis starts. For the medical test, imagine 1,000 real people.',
      'Out of 1,000 people, 1 is sick and 999 are not. 1% of the 999 healthy people test positive by mistake. Compare that with the 1 true positive.',
      'Chart: (99.1 − 98.2) / 98.2 ≈ 0.9%. Test: 0.99 / (0.99 + 9.99) ≈ 9%. Salaries: sort the 10 values; the median is the middle one, not the average.',
    ],
    takeaway: 'Ask three questions: Where does the axis start? What is the base rate? Is it the average or the median? Those three catch a large share of misleading statistics.',
    material: `Survey result: "Customer satisfaction score: Brand A 98.2, Brand B 99.1" (chart below)

Medical test: A disease affects 1 in 1,000 people. A test catches 99% of sick people, and wrongly flags 1% of healthy people.

Startup salaries: A 10-person startup says "our average salary is $200,000!" The CEO earns $1,100,000 and the other 9 people earn $100,000 each.`,
    chart: { title: 'Customer satisfaction', axisMin: 98, bars: [{ label: 'Brand A', value: 98.2 }, { label: 'Brand B', value: 99.1 }] },
    questions: [
      { type: 'choice', prompt: 'Why does Brand B look about 5× better in the chart?', options: ['Because it really is 5× better', 'Because the axis starts at 98 instead of 0', 'Because the bars are different colours', 'Because the survey was rigged'], correct: [1], explain: 'Cutting off the axis makes tiny differences look huge.' },
      { type: 'number', prompt: 'By what percent is Brand B\'s score actually higher than Brand A\'s?', min: 0.8, max: 1.0, unit: '%', explain: '(99.1 − 98.2) / 98.2 ≈ 0.92%, which is a tiny difference.' },
      { type: 'number', prompt: 'You test positive. What is the chance (in %) that you actually have the disease?', min: 8, max: 10.5, unit: '%', explain: 'Out of 1,000 people: about 0.99 true positives and about 9.99 false positives, so 0.99 / 10.98 ≈ 9%. The rare base rate dominates.' },
      { type: 'number', prompt: 'What is the MEDIAN salary at the startup?', min: 100000, max: 100000, unit: '$', explain: 'Sorted, the middle values are both $100,000. One huge salary pulls the average up to $200,000.' },
      { type: 'choice', prompt: 'Ice-cream sales and drownings both rise in the same months. What is the most likely explanation?', options: ['Ice cream causes drowning', 'Drowning makes people buy ice cream', 'A third factor (hot weather) drives both', 'It is pure coincidence'], correct: [2], explain: 'Hot weather means more swimming and more ice cream. This is a confounding variable.' },
    ],
  },
  {
    id: 'vendor-decision',
    track: 'think',
    kind: 'quiz',
    title: 'Make the Call: Choose a Vendor',
    difficulty: 'Hard',
    minutes: 20,
    brief: [
      'Your school club needs a website builder for the next <strong>3 years</strong>. You must recommend one, and real decisions have hidden details.',
      'Must-haves: (1) at most <strong>$400 total</strong> over 3 years, (2) online event sign-up forms, (3) mobile-friendly design.',
    ],
    thinkPrompt: 'Before calculating: which vendor does your gut pick, and why? Then list the steps you will use to check it properly.',
    hints: [
      'Turn every option into the same unit: total cost over 36 months, including setup and add-ons.',
      'Total = setup + monthly × 36 (+ add-on × 36). Then remove any vendor that misses a must-have.',
      'SiteSprout $432 (too expensive), PageCraft $388, BuildBee $50 + $180 + $108 = $338 with the forms add-on, QuickWeb is not mobile-friendly.',
    ],
    takeaway: 'Gut picks fall for headline prices. Put every option on the same basis (here, total cost over the full time period), check the must-haves strictly, then test whether the decision still holds if things change.',
    material: `Vendor      | Setup | Monthly | Event forms                | Mobile-friendly
------------|-------|---------|----------------------------|----------------
SiteSprout  | $0    | $12     | Yes                        | Yes
PageCraft   | $100  | $8      | Yes                        | Yes
BuildBee    | $50   | $5      | Only with add-on (+$3/mo)  | Yes
QuickWeb    | $0    | $6      | Yes                        | No`,
    questions: [
      { type: 'number', prompt: 'What does SiteSprout cost in total over 3 years?', min: 432, max: 432, unit: '$', explain: '$12 × 36 = $432, which is over budget even with no setup fee.' },
      { type: 'choice', prompt: 'Which vendors meet ALL three must-haves? (Select all that apply.)', options: ['SiteSprout', 'PageCraft', 'BuildBee (with the forms add-on)', 'QuickWeb'], correct: [1, 2], explain: 'SiteSprout is over budget and QuickWeb is not mobile-friendly. PageCraft costs $388; BuildBee with the add-on costs $338.' },
      { type: 'choice', prompt: 'Which one is the cheapest that meets every must-have?', options: ['SiteSprout', 'PageCraft', 'BuildBee (with the forms add-on)', 'QuickWeb'], correct: [2], explain: 'BuildBee: $50 + $5×36 + $3×36 = $338.' },
      { type: 'number', prompt: 'PageCraft announces its monthly price goes up to $10 after the first year. What is its new 3-year total?', min: 436, max: 436, unit: '$', explain: '$100 + $8×12 + $10×24 = $436, now over budget. Checking how sensitive a decision is to changes matters.' },
    ],
  },
  {
    id: 'judge-the-sources',
    track: 'think',
    kind: 'quiz',
    title: 'Judge the Sources',
    difficulty: 'Easy',
    minutes: 15,
    brief: [
      'You\'re writing a report on whether a 4-day school week improves learning. You find five sources. Decide which ones deserve your trust, and why.',
    ],
    thinkPrompt: 'Before reading the questions: rank the five sources from most to least trustworthy, and write one reason for your top and bottom choices.',
    hints: [
      'For each source ask: who made it, how do they know, and what do they gain if you believe them?',
      'Look for: a method you can check (data, a comparison group), independence from the people who benefit, and whether a single story is being used as proof.',
      'Most reliable: B (a large study with a comparison group, published for others to check). Red flags: A sells the product, C is one anecdote, E has no source and uses outrage.',
    ],
    takeaway: 'Ask "who, how do they know, and what do they gain?" A strong source shows its method, compares against something, and doesn\'t profit from your belief.',
    material: `A) A company that sells 4-day-week scheduling software: "Schools love it: test scores jump!"
B) A study of 12,000 students in 2 states, comparing schools that switched to similar schools that didn't, with data shared online.
C) A viral video of one parent: "My son's grades went up after the switch!"
D) A news article that quotes study B and also interviews two teachers who disagree with each other.
E) A post with 40k shares: "SHOCKING: 4-day weeks DESTROY kids' futures!!!" (no source given)`,
    questions: [
      { type: 'choice', prompt: 'Which source gives the strongest evidence?', options: ['A', 'B', 'C', 'D', 'E'], correct: [1], explain: 'It is large, compares with a similar control group, and its data can be checked.' },
      { type: 'choice', prompt: 'Which sources have a clear conflict of interest or no evidence at all? (Select all that apply.)', options: ['A', 'B', 'C', 'D', 'E'], correct: [0, 4], explain: 'A profits from your belief. E gives no source at all and relies on outrage. (C has evidence, just very weak evidence.)' },
      { type: 'choice', prompt: 'What is the main weakness of source C?', options: ['Parents are always biased', 'It is a single case: his grades might have risen for many other reasons', 'Videos cannot be trusted', 'It is too old'], correct: [1], explain: 'An anecdote cannot separate the effect of the switch from everything else in the child\'s life.' },
      { type: 'choice', prompt: 'How is source D best used?', options: ['Ignore it: news is always biased', 'As a pointer to the original study, plus context about how it plays out in classrooms', 'As stronger proof than B', 'Only quote the teacher who agrees with you'], correct: [1], explain: 'Good journalism leads you to primary sources and shows disagreement. Then read B yourself.' },
      { type: 'choice', prompt: 'Lots of people shared E. What does that tell you about whether it is true?', options: ['It is probably true', 'Nothing: shares measure emotion and reach, not accuracy', 'It is definitely false', 'It is true for most kids'], correct: [1], explain: 'Shares measure how something makes people feel. Check the claim itself.' },
    ],
  },
  {
    id: 'survivorship-bias',
    track: 'think',
    kind: 'quiz',
    title: 'Who Is Missing from the Data?',
    difficulty: 'Medium',
    minutes: 15,
    brief: [
      'The most dangerous data is the data you never see. In each case, ask: <strong>who or what was left out</strong>, and how does that change the conclusion?',
    ],
    thinkPrompt: 'Read case A. Before answering, write where YOU would add armour, and explain why in one sentence.',
    hints: [
      'In each case, think about the examples that could not be counted: they crashed, failed, or never answered.',
      'A: planes hit in some places never came back. B: who answers an online survey? C: how many dropouts did NOT become billionaires?',
      'A: armour the engines (the places with no holes on returning planes). B: sampling bias. C: survivorship bias. D: the apps that died are not in the store.',
    ],
    takeaway: 'Before you trust a pattern, ask what is invisible: the failures, the silent people, the ones that didn\'t survive. Many popular "success lessons" are survivorship bias.',
    material: `A) In a war, engineers study planes that RETURNED from missions. Bullet holes cluster on the wings and tail; there are few on the engines.

B) A website pop-up survey asks: "How often do you use the internet?" 98% answer "every day". A news story reports: "98% of people use the internet daily."

C) "Bill Gates, Steve Jobs and Mark Zuckerberg all dropped out of college. Dropping out helps you succeed!"

D) "Old apps were so well built! Every app from 2012 that I still use is great."`,
    questions: [
      { type: 'choice', prompt: 'Case A: where should the extra armour go?', options: ['Wings and tail, where the holes are', 'Engines, where returning planes have few holes', 'Spread evenly everywhere', 'Nowhere: the data is useless'], correct: [1], explain: 'Planes hit in the engines didn\'t come back to be counted. The missing holes show where hits are deadly.' },
      { type: 'choice', prompt: 'Case B: what is the problem?', options: ['The sample is too small', 'Sampling bias: only internet users could answer an online survey', 'The question is unclear', 'There is no problem'], correct: [1], explain: 'People who never use the internet couldn\'t see the pop-up. The sample decided the answer.' },
      { type: 'choice', prompt: 'Case C: which information is missing to judge the claim?', options: ['Their exact net worth', 'How many college dropouts did NOT become successful, compared with graduates', 'Which colleges they attended', 'Nothing is missing'], correct: [1], explain: 'Without the many dropouts who struggled, you only see the winners: survivorship bias.' },
      { type: 'choice', prompt: 'Which cases are mainly examples of survivorship bias? (Select all that apply.)', options: ['A', 'B', 'C', 'D'], correct: [0, 2, 3], explain: 'A, C and D look only at the "survivors". B is a related problem (who gets sampled), usually called selection or sampling bias.' },
    ],
  },
  {
    id: 'reasoning-traps',
    track: 'think',
    kind: 'quiz',
    title: 'Reasoning Traps & Logic Puzzles',
    difficulty: 'Hard',
    minutes: 20,
    brief: [
      'These puzzles are designed so that the fast, intuitive answer is wrong. Slow down and check each answer before you commit.',
    ],
    thinkPrompt: 'Write your FIRST gut answer to the bat-and-ball question, then check it by putting the numbers back into the problem. Was your gut right?',
    hints: [
      'Check every answer by substituting it back. For the cards, think about which cards could BREAK the rule.',
      'Bat and ball: if the ball costs x, the bat costs x + 1.00. Lily pads: if they double every day, what were they the day before full? Knights always tell the truth and knaves always lie.',
      'Ball = 5 cents. Lily pads = 47 days. Cards: A and 7. A is a knave and B is a knight. The bloops syllogism is valid; the cats one is not.',
    ],
    takeaway: 'Your fast intuition is useful but easily fooled. The habit of checking (putting the answer back in, looking for what would disprove it) is exactly what disappears when you outsource thinking.',
    material: `1. A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball.

2. A patch of lily pads doubles in size every day. It takes 48 days to cover the whole lake.

3. Four cards each have a letter on one side and a number on the other. You see: A   K   4   7
   Rule: "If a card has a vowel on one side, it has an even number on the other."

4. On an island, knights always tell the truth and knaves always lie. A says: "We are both knaves." (talking about A and B)

5. (i)  All bloops are razzies. All razzies are lazzies. So all bloops are lazzies.
   (ii) Some cats are black. Some black things are cars. So some cats are cars.`,
    questions: [
      { type: 'number', prompt: '1. How much does the ball cost, in cents?', min: 5, max: 5, unit: 'cents', explain: 'Ball x, bat x + 100. Then 2x + 100 = 110, so x = 5. (The tempting answer, 10 cents, makes the total $1.20.)' },
      { type: 'number', prompt: '2. How many days does it take to cover HALF the lake?', min: 47, max: 47, unit: 'days', explain: 'It doubles daily, so it was half full one day before it was full.' },
      { type: 'choice', prompt: '3. Which cards must you turn over to check the rule? (Select all that apply.)', options: ['A', 'K', '4', '7'], correct: [0, 3], explain: 'A could have an odd number; 7 could have a vowel. K is irrelevant, and 4 can\'t break the rule whatever is on its back.' },
      { type: 'choice', prompt: '4. What are A and B?', options: ['Both knights', 'Both knaves', 'A is a knave, B is a knight', 'A is a knight, B is a knave'], correct: [2], explain: 'A knight couldn\'t say "I am a knave", so A is a knave and the statement is false. So they are not both knaves: B is a knight.' },
      { type: 'choice', prompt: '5. Which arguments are logically valid? (Select all that apply.)', options: ['(i) the bloops argument', '(ii) the cats argument'], correct: [0], explain: '(i) is a valid chain. In (ii), the black cats and the black cars can be completely different black things.' },
    ],
  },
];
