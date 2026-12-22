# Diploma · Written study and exam practice

**Decision for the next pilot, 22 December 2026.** Keep open questions at the centre of study. Make the smallest useful session one answer that the learner can save and leave. Over time, ask for longer explanations and more independent work. The app takes care of finding the next question, keeping the learner's place and deciding when to offer help.

The conversational tutor has been removed from the working tree. Read-aloud and editable dictation remain optional input and output aids. The five-topic pilot is implemented locally. The wider curriculum and study of learning outcomes are still proposals.

## Pilot status

- Oggi resumes the active question or feedback on the same device. The [round planner](../packages/flows/src/session-progress.ts) preserves review order and splits new readings without changing card IDs. The [attempt checkpoint](../apps/web/src/app/attempt.ts) records the first grade and links overrides to it. The summary uses journal events from the original start, including time logged before a pause.
- [Three history topics](../courses/src/rounds.ts) have 11 short readings and 23 existing cards. A longer synthesis follows a stopping point. [Arithmetic and SQL](../apps/web/src/components/practice.tsx) use unscored examples before fresh independent problems. A film table is used for practice so the learner cannot copy the first query about books.
- An incomplete explanation can receive one checked addition. Known gaps on the workers’ movement card have authored questions. A second miss offers the source passage again. The app uses the last recorded result and any override for that item. It does not infer a cause from typing speed. The final optional challenge favours a covered topic with a miss. It uses written self-comparison and has no effect on FSRS.
- [The benchmark](../apps/web/scripts/benchmark-grading.ts) validates 60 synthetic Italian answers against two request builders offline. The paid comparison, calibration, cost analysis, longitudinal difficulty modelling, timed rehearsals and wider rollout remain open. No real answers are sent to Jev.

## Baseline before the pilot

Keep **Oggi → Inizia / Riprendi**, the existing flashcards, prerequisite graph, FSRS, ability ratings, code execution and synced journal. The biggest change is what happens between opening a topic and answering independently.

- [Lesson expansion](../packages/flows/src/session-progress.ts) queues a reading followed by every item. The 129 Storia topics contain 921 cards, with a median of seven and a maximum of ten per topic. The first two topics alone queue nine and ten cards.
- [Guided lessons](../courses/src/guides.ts) often select a recall prompt by matching its answer to the paragraph. Of 462 Storia prompts in these lessons, 449 have their literal answer in the displayed text. These are ungraded. They can support comprehension, but give little indication of later recall. For example, the paragraph about the Manifesto shows 1848 while asking for its publication year.
- [Written feedback](../apps/web/src/components/answer-task.tsx) opens an editable correction when a long answer's reason contains a question mark. The correction stays in component state and never goes back to the grader. The learner has to judge whether it fixed the problem.

Counts use the parsed courses, one observation per knowledge topic for card counts and one per turn with a recall prompt for visibility. Visibility means a case-insensitive match of the full answer in a text block of that turn. These are content checks, not observations of learner performance.

## The experience to build

**Starting.** Oggi names the next small outcome, for example “Storia · Perché gli operai si unirono? Due domande.” Start directly on the task. If a draft exists, show “Riprendi la risposta” and restore it. Keep the subject switch and pause available. Never force a choice of duration.

**Studying.** Show one prompt at a time. For a due review, ask before giving any clues. For unfamiliar material, explain one idea in plain Italian, give a concrete example and let the learner act. Start the pilot with two planned questions per round. Make the first a manageable retrieval or application, then ask for one more demanding connection. Show “1 di 2” for this round. A correction belongs to its original question. Keep the promised finish line fixed.

**Stopping.** Save the first attempt once the verdict arrives, with a stable attempt ID. “Non sono d’accordo” records a linked correction. Keep “Pausa” available even while waiting for grading. Return to the exact draft, feedback or pending repair with a short, answer-free reminder. Distinguish a local save from successful sync. At a boundary, show what the learner actually did and offer **Continua** and **Finisci qui**. If the learner stops after one answer, keep the rest available.

**Visual treatment.** Keep the reading column and typography. Use the existing subject colour for the progress segments and a small subject marker. Let the question be the most prominent text. Keep the answer in place when feedback arrives. Use a short fade and a single progress fill on completion, with an instant reduced-motion alternative. Pair colour with an icon and explicit words such as “Da solo”, “Con aiuto” or “Da riprovare”. Avoid full-screen flashes, auto-advance, forced timers and red panels for partial answers. Preserve keyboard focus, announce feedback once, and keep the prompt visible above the mobile keyboard.

These defaults follow [W3C guidance on focus](https://www.w3.org/WAI/WCAG2/supplemental/objectives/o5-user-focus/) and [clear content](https://www.w3.org/WAI/WCAG2/supplemental/objectives/o3-clear-content/). Two questions and the animation choices are pilot settings to adjust with the learner.

## Editorial pilot

### Storia · La società borghese e il movimento operaio

Divide the first topic into four short rounds. Each round can be paused. Preserve the existing nine item IDs and the facts they test. The first three rounds prepare the longer fourth one.

| Round | Teach together | Independent cards, using the suffix of s00.borghesia |
| --- | --- | --- |
| Chi possiede la fabbrica? | Ownership, wages, how wealth affected the vote, bourgeois values | proletariato, societa |
| Libertà e progresso | Contrast political liberty with free trade, then give a separate example of belief in scientific progress | liberismo, positivismo |
| Quando manca il salario | Working conditions and pooled contributions | questione-sociale, mutuo |
| Come si cambia l’orario? | Negotiation, withdrawal of labour, how parties take demands into politics | sindacati, sciopero, then movimento as a separate synthesis after a delay |

**A sample first encounter**

> In una fabbrica dell’Ottocento gli operai lavorano dodici ore al giorno. Uno di loro chiede di uscire prima. Il proprietario può sostituirlo facilmente. Se si fermano tutti, invece, la produzione si blocca.
>
> Gli operai si organizzano in un **sindacato** per trattare insieme salari e orari. Se la trattativa fallisce, possono sospendere il lavoro tutti insieme. È uno **sciopero**.

While this is visible, ask “Perché il proprietario ha più motivo di ascoltare se gli operai agiscono insieme?” Accept “Perché rischia di fermare la produzione.” This is supported practice. The learner can skip it if the idea is already familiar. Close the example before an independent question and put some other work between the explanation and its recall. Reopening the example always remains possible and marks the attempt as assisted.

**A later independent card**

> Perché nacque il movimento operaio? Indica quali condizioni spinsero gli operai a unirsi, come si organizzarono e quale azione potevano intraprendere se la trattativa falliva.

Suppose the answer is “I salari erano bassi, così formarono sindacati.” Keep that sentence visible. Show “Hai spiegato il motivo e indicato l’organizzazione. Che cosa potevano fare insieme se il padrone rifiutava?” Accept “Smettere tutti di lavorare” and supply the term _sciopero_. If the learner says “Non lo so”, give the answer immediately. Offer a fresh question later. Avoid another chain of hints.

**Editorial rules.** Write the question and its required points together. Check that the lesson teaches each point and that the prompt asks for it. Split compound criteria such as “sindacati e sciopero” for feedback while preserving the original pass rule. Decide whether a term or the meaning is required. A definition can demonstrate understanding even when a separate vocabulary card still needs practice. Put dates, actors and causes in short, connected sentences. Keep the full account reachable as a reference. Review the historical accuracy and Italian by hand. Automate checks for coverage, missing prerequisites, literal answer exposure and lost IDs.

Apply the same approach to Marx and the newly unified Italian state. Use the existing [cross-topic questions](../courses/src/storia/connections.ts) as seeds for later synthesis, with their own criteria. For future Italiano and Educazione civica, use cards for knowledge, then ask for supporting evidence from a passage or application of a principle to a new case. Preserve actual composition practice where writing is the objective.

### Matematica and Informatica

- **Matematica, mat.n.ordine-prodotto.** Show one solved expression. On the next, ask for the first product in 5 + 2 × 6, then the result. If the answer is 42, contrast (5 + 2) × 6 and ask what the parentheses change. Verify with a fresh expression without highlighting. A single answer of 42 is a clue worth checking.
- **Informatica, inf.sel.select.** Keep the schema, sample rows, editor and results together. Ask for the columns needed, then complete a partial query. Run it, show the mismatched columns, and preserve the query for editing. Follow with an independent query for a different table. As in Art of PG, target a technique during guided practice and accept equivalent correct solutions during independent work.

This follows [Rosenshine’s classroom synthesis](https://www.aft.org/sites/default/files/Rosenshine.pdf) on teaching in small steps and [EEF guidance on withdrawing worked examples](https://educationendowmentfoundation.org.uk/news/eef-blog-working-with-worked-examples-simple-techniques-to-enhance-their-effectiveness). [Brilliant](https://brilliant.org/faq/) supplies a useful product example of feedback during problem solving.

## Grading and personal difficulty

**One repair per attempt.** Classify each required point as present, missing, contradicted or unclear. Show one specific response. Check the revision against the missing point and the original answer for contradictions. A successful repair acknowledges progress and leaves the first independent result intact. If the repair fails, explain briefly and move on. This gives the learner an immediate way to act on [teacher feedback](https://educationendowmentfoundation.org.uk/16-19/developing-independent-learners/feedback).

| Observable evidence | Next action |
| --- | --- |
| Previously recalled term, now forgotten | Supply the term and let FSRS schedule retrieval |
| One missing point in a sound explanation | Ask for that point once and evaluate the addition |
| Terms reversed | Give a contrast case and later reverse the example |
| Same error on two different tasks | Check a prerequisite and change the example if needed |
| Ambiguous answer, dictation error or disputed grade | Offer clarification or correction, hold the uncertain verdict out of memory |
| Learner selects “Non lo so” | Teach directly, keep an independent miss distinct from guided discovery |
| Learner leaves or the provider fails | Preserve the work, assign no failure |

Track patterns per concept and retire them when fresh independent work resolves them. Use the existing misconception and override mechanisms. Never infer inattention or a reading difficulty from response time. Offer simpler wording, read-aloud or a smaller step on demand.

**Grader experiment.** Keep exact checks and executable tests first. The current [written grader](../apps/web/src/app/grade.ts) defaults to Claude Opus 5.5 through Anthropic. Compare its binary result with criterion-level Opus and [Jev 1.16](https://openrouter.ai/typesafe/jev-1.16) through OpenRouter. Jev can classify several criteria in one request. The app owns the teaching response. Use an authored follow-up for a known gap. Escalate ambiguity to the existing grader or allow a retry. Avoid a chain of model calls on ordinary answers.

Start with 60 hand-labelled Italian answers to 12 prompts. Include paraphrases, omissions, negations, contradictions, slips, unsupported keywords and alternate solutions. Hold out entire prompts. Compare false passes and false failures separately, agreement on the missing point, abstentions, latency and cost including retries. Choose thresholds from observed errors following [OpenRouter’s guidance](https://openrouter.ai/blog/tutorials/how-to-use-jev/). This small set can expose defects but cannot establish production reliability. Start with synthetic examples. Keep real answers with the existing provider until a separate rollout decision.

## Architecture and delivery order

1. **Make a short round resumable.** Keep eligibility and spacing in [core](../packages/core/src/session.ts). Put selection, partial topic progress and the stopping boundary behind one operation in [flows](../packages/flows/src/session-progress.ts). Expose the next activity, progress and checkpoint to the route. A round ending must leave a route back to the remaining material. Today [LessonRead unlocks knowledge topics](../packages/core/src/status.ts) and makes unanswered cards eligible. Emit it once the teaching material is covered. Persist the unfinished round independently so returning cannot unlock unseen material or repeat recorded answers.
2. **Ship one complete example locally.** Author the four Storia rounds, including the missing-strike repair. Keep content, acceptable variants and follow-ups in the course package. Replace punctuation-based UI branching with a typed decision. Let [answer flow](../packages/flows/src/answer-flow.ts) own the attempt, optional repair and final disposition. Keep provider details behind the grading interface. Components display the decision and send actions.
3. **Prove the learning record.** Give each independent attempt at most one memory update. Aided work, previews, immediate retries and uncertain grading never earn a successful review. Preserve existing item and problem IDs, replay old events unchanged and test overrides. Keep account-scoped drafts separate from synced evidence. Store only the criterion IDs and outcomes needed for later practice. Test pause during grading, stale tabs, a changed course version, duplicate submission, offline recovery, provider failure and exhausted queues.
4. **Extend to the other four pilot topics.** Run the grader comparison alongside this work. Add the personal difficulty rules once the evidence is dependable. Keep the existing planner for untouched topics and make the pilot reversible.
5. **Build exam practice into normal study.** Start with a single unfamiliar variation, then a short mixed set of previously studied material, then an extended independent task. Introduce optional timing only for rehearsals. Report what the learner demonstrated on fresh work and what to practise next. [Khan Academy’s Mastery Challenges](https://support.khanacademy.org/hc/en-us/articles/360037494231-What-are-Mastery-Challenges) and [Duolingo’s mistake review](https://blog.duolingo.com/guide-to-duolingo-practice-hub/) illustrate useful product patterns. Their product descriptions do not establish effectiveness for Diploma.

## How to decide whether it works

Run the five-topic pilot over two weeks. Keep similar untouched questions for comparison. Record counts locally without raw answer text for analytics. Review actual examples where a result is disputed.

- **Friction.** Track starts that reach an answer, time to first attempt, resumption without retyping and whether stopping felt easy. Occasionally ask “Troppo, giusto o troppo poco?” at a natural break.
- **Learning.** Check an equivalent unseen prompt unaided after roughly a day and a week. Include explanation and transfer. Keep evaluation probes separate from FSRS grades when they duplicate a review. Record help used and missed criteria.
- **Decision.** Expand when starting and returning feel easier and delayed independent answers hold up or improve. If completion rises while recall falls, inspect clue leakage and task difficulty. If recall improves but starting still feels heavy, shorten the round before simplifying the material.

A [classroom systematic review](https://pdf.poojaagarwal.com/Agarwal_etal_2021_EDPR.pdf) supports retrieval across varied settings. A [meta-analysis of practice tests](https://eric.ed.gov/?id=EJ1390002) found lower test anxiety on average. Neither establishes the right dose for one adult learner. Use the learner’s experience and later independent performance to adjust it.
