# Building a course

This guide is for an agent that builds or extends a subject course in `courses/src/`. It holds what applies to every subject: what makes a course good, and the workflow that produces one without wasting tokens. Rules for one subject belong in that subject's brief, not here.

Two courses were built before this guide was written. Storia is a knowledge course: 129 topics and 921 questions. Matematica is a skill course: 305 topics and 3,779 exercises. The numbers and the mistakes quoted below come from those two builds.

Read `packages/course-format/src/schema.ts` first. It is the source of truth for what a course can contain. If this guide and the schema disagree, the schema is right and this guide needs a fix.

## What makes a course good

### Scope comes from the exam and from the learner

- The upper limit is the school's programme for the exam. Cover all of it, and mark which parts the school asks with a proof or in more depth.
- The lower limit is what the learner knows today. Ask; do not assume. The Matematica course starts right after basic arithmetic because the learner said so. A course that starts too high is useless however good the upper units are.
- Use a strong existing curriculum as a checklist for scope and detail. Compare its topic list with yours before you fix the map. The first Matematica plan had 12 topics for numbers, fractions and powers. A public reference list showed that this needed about 70.

### One idea per topic

A topic is the unit the scheduler teaches, tests and repeats. If a topic holds two ideas, a learner who fails one repeats both.

- A skill topic teaches one procedure. If the lesson needs two rules, it is two topics.
- A knowledge topic is one question an oral exam can ask, answerable in two or three minutes. In Storia this came to about 240 words of lesson and 4 to 10 questions.
- Split a topic when its parts can be learned and forgotten separately. Do not split facts that explain each other inside one story: they are easier to remember together.
- Decide the size while you write the topic map. Storia was written with topics that were too large and needed a whole extra pass to split them.

### Order and links

- A topic may point only at topics that come earlier in the course.
- A key prerequisite gates a topic: its skill is used inside this topic's own steps. A non-key prerequisite only says "study this first". Do not mark a link as key unless failing the earlier topic makes this one impossible.
- `encompasses` says that practising this topic also practises an earlier one. Set it only when that is really true, with a weight. These links let one review count for several topics, so they are worth the care.
- A knowledge course needs topics that tie earlier ones together: causes, comparisons, consequences across units. The oral exam asks for exactly these connections.

### Lessons

- Start from what earlier topics taught. Assume nothing else.
- State the rule or the fact, then show it at once on a concrete case. Name the typical mistake.
- Short sentences, one idea each, the standard school term for each thing, and the same term every time. A new term gets a one-line explanation where it first appears.
- No filler: no motivation, no history of the subject, no summary of what the lesson is about to say.
- Write in your own words. Never copy a sentence or an exercise from a book or a website, whatever its licence.

### Questions and exercises

- Ask only what the app can check. Read the check types in the schema and the grading code in `packages/grading/src/` before you design questions. There is no multiple choice. The only pictures are E/R diagrams.
- A recall question has exactly one defensible short answer, and the lesson states it. List every other reasonable spelling in `accept`.
- An explain question is what the examiner says aloud. Its rubric points are single statements that can each be judged as said or not said. Core points decide pass or fail.
- Exercises in a skill topic run from very easy to exam level, and no two are the same. Difficulty 5 is standard and 7 is exam level.
- Compute every numeric answer in code from the numbers of the exercise. Never type a result by hand. Choose the solution first and build the exercise around it, so that answers are whole numbers or simple fractions.
- Know what a check cannot tell apart. A formula check compares values, so it cannot verify "simplify" or "factor": ask for the numbers inside the result instead. A numeric check cannot tell 2/4 from 1/2.
- Add a misconception only for a real, common mistake that gives a predictable wrong answer.

### Asking for an answer that is not a number

An exercise step in Matematica takes one typed answer: a number or a formula. Many natural questions have neither as their answer. These forms worked there. Design the numbers so that each of them has exactly one right answer.

- **An inequality or an interval.** Ask the boundary numbers. Then ask a question whose answer shows the direction, such as "the smallest whole number that is a solution" or "how many whole numbers are solutions".
- **A set of solutions.** Ask the smallest and the largest solution, or their sum and their product.
- **A point.** Ask one coordinate per step.
- **A yes or no, or a classification.** Prefer a count that answers it: "how many real solutions" gives 0, 1 or 2. Only when no count exists, state a code in the prompt, such as "write 1 if it increases, 0 if it decreases". Keep codes rare.
- **An infinite result.** State a code in the prompt: 1 for plus infinity, −1 for minus infinity, 0 for a finite value. Mix finite and infinite cases so the code is not a giveaway.
- **Where a quantity is positive, or where a function rises.** Ask the boundary points, then a count such as "in how many intervals is it positive". The sign at a test point shows too little.
- **A result whose form matters**, such as a factorisation. Ask the numbers inside the form: for (x + a)(x + b) with a < b, ask a and b.
- **A long study with many results.** Ask the three or four numbers that pin it down, not every intermediate result.
- **A graph.** The app draws no graphs. Describe the situation in words and numbers, or ask for the numbers that determine the graph.

Keep an exercise to four steps at most. The number of answer boxes can hint at the answer, for example at how many solutions exist, so keep the number of steps the same across the exercises of one kind.

### Asking for code or a diagram

The app runs SQL and PHP in the browser and compares what the learner's code does with what the solution does. It never compares the text. See `packages/sandbox/src/` for what runs, and `src/informatica/build.ts` for the builders.

- **A query** is right when its rows are those of the solution. Column names and column order do not count. Say in the request which columns to show, and set `ordered` only when the request asks for an order.
- **A change to the database** needs probes: queries or statements run on the learner's database and on the solution's, whose replies must match. Probe what the exercise is about, including what must be refused. Each probe carries the sentence the learner reads when it fails.
- **A PHP page** is sent one or more requests. State in the request the exact names of the fields and the exact texts the page must show. Add a request with a hostile or missing value when the topic is about that.
- **An E/R diagram** is compared entity by entity. The request must settle every cardinality and name every attribute. Use `also` for other fair names of an entity.
- **Anything else**, such as HTML, is judged by a language model against rubric points. Use it only where code cannot decide.
- The data must give a wrong query a wrong result. A join exercise needs a row without a match, and a filter needs rows it throws away.
- SQL is the MySQL of the exam, run by SQLite through a translator. `ALTER TABLE ... ADD CONSTRAINT`, `MODIFY` and `x - INTERVAL` do not run. "Today" is always 16 June 2027.

### Ids never change

Progress is stored against topic, item and problem ids. Changing an id throws away the learner's history for it. Problem ids come from the position in the list, so add new problems at the end and never reorder or delete.

### Sources

- Check the licence of each source before you use it, and say which facts are verified and which are not.
- Copyrighted material may be used as a scope checklist, not as text.
- Books the learner bought stay out of the repository, and so does text extracted from them. The repository is public.
- Keep anything personal about the learner out of committed files. A brief that describes the learner must not be committed.

## The workflow

The order matters. Each step exists to make the next one cheap.

1. **Fix the scope.** Collect the programme, the learner's starting level and the sources. Ask the learner which books they can provide before you start, and whether they are needed at all.
2. **Write the topic map.** One text file with every unit and every topic: id, kind, title, and the file and export name of each unit. Nothing is written before the map is fixed. Writers may not add, drop, rename or reorder topics.
3. **Write the builders.** A `build.ts` per course with small functions that turn content into the format, so that unit files stay close to plain content. See `src/storia/build.ts` and `src/matematica/build.ts`.
4. **Write a check script.** It checks one unit file against the map. See the list below.
5. **Write one pilot unit yourself.** The pilot shows what the builders, the linter and the check script still get wrong, before that cost is multiplied by the number of units. It also becomes the model every writer copies.
6. **Write one brief.** It is the only instruction a writer gets, so it holds everything: the learner, the three or four files to read, what is fixed by the map, what a topic contains, what the app can check, language and notation, the linter's rules, how to run the checks, and the format of the final report. Put the rules a reviewer would apply into the brief. That is what removes the need for a review pass.
7. **Run the writers.** One fresh agent per unit, each writing exactly one file and touching nothing else. Each agent runs the check script and fixes its file until the script reports no errors.
8. **Integrate.** Add the units to the course index and run `bun run check` from the repository root. Fix lint and type errors yourself.
9. **Verify what the script cannot.** See "Verification" below.
10. **Report.** Say what was checked, how, and what was not checked.

### What the check script checks

- Topic ids, titles, kinds and order match the map.
- Every link points at an earlier topic. No id appears twice.
- Every formula renders, and no formula markup sits inside plain text.
- Every answer is one the app can accept, and every expected formula can be read and has a value at the points where it is compared.
- Counts and ranges: lesson length, number of exercises, difficulty range, number of recall and explain items.
- With a `--dump` flag it prints every question with its computed answer, one per line. Reading this dump is the main quality control for a writer and for you.

### Verification

A second agent pass over every unit is the expensive way to find errors. Use these instead, in this order.

- **Scripts for anything a script can decide.** For the integrals unit, a script derived each of 249 primitives numerically and compared it with the integrand. It found two wrong constants that a reader had missed.
- **Read the dump** of the units with the highest stakes: those that match the exam directly, and any unit whose writer was cut off.
- **Recompute what was typed by hand.** Worked examples and lesson formulas are typed, not computed, so they are where errors survive.
- Fix small findings yourself. Do not start an agent for them.

## Spending fewer tokens

The Storia build ran three passes with one agent per unit each time: write, audit, split. The Matematica build ran one pass and still hit usage limits three times, because each writer used between 150,000 and 260,000 tokens.

- One pass. No audit pass and no split pass: the brief and the map carry those rules.
- A writer reads the brief, the builders, the pilot unit and its block of the map. It does not read other units, the schema or the app.
- If writers need a source, prepare one extract per unit once and give each writer only its own.
- Never resume a large agent for a follow-up. Its whole context is paid again. Use a fresh agent with a narrow brief, or do the fix yourself.
- Run writers in small batches, three at a time. Usage limits kill every agent that is running, and a killed agent that has not yet written its file has produced nothing.
- When an agent is cut off after writing its file, do not restart it. Run the check script on the file and finish the work yourself.
- Ask for a short final report: the file, the counts, the last line of the check script and a list of doubts. A long report is paid twice.
- Before a large build, tell the learner the expected size and ask which model the writers should use.

## Known gaps

- Worked examples in Matematica units 2 to 16, 19 and 20 were checked only by the agents that wrote them.
- A question that would be multiple choice elsewhere is asked here with a number code stated in the prompt. It works, but it is clumsy.
