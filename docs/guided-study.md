# Diploma · From opening the app to remembering tomorrow

> This earlier design review predates the guided rounds on Oggi. The [written study plan](written-study.md) supersedes its rollout and conversational mode proposals.

## The first change to test

Open Diploma and see one invitation, **Riprendi** if there is unfinished work, otherwise **Inizia**. Under it, say what will happen in concrete terms, for example “Storia · Perché gli operai si unirono? Puoi fermarti dopo la prima domanda.” The next screen already contains something to do. At the first clean stopping point, show “Risposta salvata” once saved, **Continua** and a quiet **Finisci qui**. No commitment to a duration. No lost work for taking a break.

The learner should decide what an answer means, which operation goes first, or why one event caused another. Delegate choosing a duration, reconstructing context and judging readiness to the app. Keep subject choice, alternative input and an exit within reach.

This is a product and curriculum review based on the learner's account, source inspection and counts from coursePackages. The examples below are proposals. There are no observed completion rates or live grader results.

## What the current experience asks of you

- A new course has its own placement path. A returning learner gets four duration cards on Oggi. The cards also affect which subjects appear. See [home](../apps/web/src/routes/index.tsx).
- The [planner](../packages/core/src/session.ts) fits reviews before lessons. [Five minutes](../packages/core/src/tuning.ts) is review-only. A new lesson costs 15 minutes. Even one scheduled review leaves too little room for a lesson in the initial 15-minute plan. A hidden 15-minute default would preserve that problem.
- The [session](../apps/web/src/routes/sessione.tsx) shows the whole knowledge lesson before “Continua”, or the rule and every worked step before “Ora tocca a te”. Enter saves a click but still asks for a readiness decision. The [flow](../packages/flows/src/session-progress.ts) treats reading and answering as separate activities.
- [Resume](../apps/web/src/app/open-session.ts) remembers the course when specified, duration and time for half an hour. It can rebuild a plan but cannot restore a half-written answer. The first interruption can happen before the first completed task.
- Art of PG has three especially useful references in its web app. Study how guided-query.tsx puts the editor alongside guidance, lesson-reader.tsx offers listening with browser speech fallback, and open-session.ts provides draft state. Borrow those interactions. Spoken conversation also needs turn-taking, transcription repair and spoken feedback.

## How to choose the next action

1. Restore the exact unfinished task first. Save the activity and item IDs, course version, step, typed draft, help used and feedback state locally per account from the first interaction. Restore after an overnight break with a one-line recap. Explicitly finishing clears the pointer. Reconcile with synced answers first so a completed attempt is never submitted twice. If content changed, retain recoverable text and reopen the nearest valid step.
2. On first use, surface one suggested subject with “Cambia materia” secondary. Start or resume its existing placement one question at a time. Explain “Serve a saltare ciò che sai già.” Allow a pause after each answer. Never translate a skipped placement question into a failure.
3. Otherwise use existing review priority and subject ordering. Begin with one due retrieval if available. If new learning is eligible, offer one guided idea next in the same subject when possible. Respect prerequisite locks, review overload and remediation. When only reviews are eligible, keep going one at a time. When nothing is eligible, state when the next review is due.
4. Replan at meaningful boundaries. Keep a multi-step solution together. Save after each answer and allow an immediate exit. Use a short recap at a natural break, for example “Hai spiegato perché nacquero i sindacati. La prossima volta lo riprovi senza aiuto.” Only promise a review if scheduled.

Preserve the existing log and spaced reviews. Add a next-activity selector alongside timed planning. Test no reviews, mixed review and lesson, overload, all locked, interrupted placement, an overnight draft and a remote completion. Verify that repeated short visits can still introduce new material.

## Pilot lesson · Storia

The first topic, s00.borghesia, moves through class, political power, values, two similar political and economic terms, positivism, working conditions and several forms of collective action. Keep the historical arc. Give each exchange one job. Here is a proposed sequence within that topic.

**1 · Chi ha il potere?**

> Nell’Ottocento, in molti paesi europei, per votare bisogna avere una certa ricchezza. Un industriale possiede una fabbrica. Un operaio vive del suo salario.
>
> Chi dei due ha più probabilità di poter votare? Perché?

Accept “L’industriale, perché è più ricco.” Then connect the answer to vocabulary. “Esatto. Chi possiede fabbriche, banche o attività commerciali fa parte della borghesia. La ricchezza può dare anche potere politico.” If the learner says “l’operaio perché gli operai sono di più”, respond “Hai ragionato sul numero di persone. Qui conta chi ha diritto al voto. Da cosa dipende?” Allow “Mostrami” after one repair.

**2 · Due parole simili**

> La **libertà di esprimere le proprie idee** è una libertà politica. La difende il liberalismo.
>
> Il **libero commercio** è una scelta economica. Lo sostiene il liberismo.
>
> Un imprenditore chiede di togliere i dazi sulle merci. Quale delle due idee sta difendendo?

On confusion, ask “I dazi riguardano il commercio o il diritto di parola?” Later reverse the example and remove the two labels from view.

**3 · Perché unirsi?**

> Un operaio si ammala. Non lavora e perde il salario. Ogni mese i suoi compagni versano una piccola quota in una cassa comune.
>
> In che modo quella cassa cambia ciò che succede quando qualcuno si ammala?

Name società di mutuo soccorso after the prediction. Then change the problem. “Ora il problema è l’orario di dodici ore. Basta la cassa comune? Chi può trattare con il proprietario?” Introduce sindacato and sciopero through that distinction.

**4 · Metti insieme le idee**

After teaching the remaining values, beliefs and political organisation, remove the examples and ask “Spiega come la ricchezza poteva dare potere politico alla borghesia e perché gli operai si organizzavano.” Score those two causal links with their own criteria. Do not reuse the existing class-and-values rubric for this different prompt. Return later to an unseen oral question without cues.

These are sample exchanges, not complete coverage. Before publishing, map every existing item to the exchange that teaches it, including positivismo, shared values and socialist parties. Keep deeper context available for exam preparation.

## Different jobs for different subjects

- **Matematica** · For the first lesson, show “2 + 3 × 4” with “Quale operazione fai per prima?” already present. If the learner picks addition, show “2 + (3 × 4)” and ask for the product. Then remove the parentheses and try “5 + 2 × 6”. Later contrast “(5 + 2) × 6”. Move from selecting the first operation to solving independently. Teach equal precedence separately. Keep the expression visible throughout.
- **Informatica** · The opening lesson already has a good concrete example. Show “38” and ask “Che cosa sai di Anna?” Add “La temperatura di Anna è 38 °C.” Ask what the context supplied. For SQL, show a tiny table and ask which rows should survive before asking for a query. Preserve code and results on error. Use diagrams or code when those are the actual exam skills.
- **Italiano, when added** · Use voice for explaining a passage or defending an interpretation. Keep the passage available for finding evidence. Preserve actual writing tasks where written composition is the goal.

## Editorial criteria for the whole course

The current packages contain 600 topics. Storia has 129, Matematica 305 and Informatica 166. Median words in lesson block text are respectively 254, 131 and 54, excluding worked examples and non-text fields. Storia reaches 378 words in s10.foibe. Length flags where to inspect. A short unfamiliar formula can take more effort than a paragraph.

For each topic, write the independent exam task first. Identify its prerequisite and one likely wrong answer. Build backwards to one example, a guided attempt, a specific repair and a fresh independent attempt. Use short spoken Italian, explicit subjects and consistent terms. Put the first action beside the first useful example. Offer replay, adjustable text size and spacing, and access to previous context without losing the answer. Avoid a carousel with a Next button after each sentence.

Keep supported practice separate from memory evidence. A visible solution, a hint and a corrected retry are useful instruction. Only independent performance should establish unaided recall. In the pilot, keep guided turns outside graded log events. Emit LessonRead only once the intended knowledge content is covered. Retain the existing independent questions and stable IDs where their meaning is unchanged.

This sequence draws on the [IES practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) on spacing, alternating worked solutions with problems, retrieval and explanatory questions. Exact turn length and pacing are hypotheses to test with this learner.

## Oral mode and grading

Start with Storia. One explicit “Ascolta e rispondi” starts a foreground conversation. Speak one idea and the question, stop playback, signal listening, then accept the answer. Support “ripeti”, “più lentamente”, “aiuto”, “pausa” and “basta”. Allow thinking pauses. Silence is never a wrong answer. Offer push-to-talk and text fallback. Stop the microphone on pause or exit. Explain where speech is processed before enabling it. Save no raw audio by default.

Read back an uncertain name or date for confirmation before grading. If transcription fails, retry or type with the same prompt. Speak one useful correction, then wait. Keep a transcript available without requiring a glance. Test a complete exchange with the screen out of sight, including repair and stopping. Verify device support before promising locked-screen use.

All 224 Storia explanation questions have rubrics. The [grader](../packages/grading/src/model.ts) asks for all core points, tolerates spelling slips and returns a binary verdict, reason and possible misconception. The next improvement is evidence for each required point and an actionable response.

For s00.borghesia.societa the prompt asks generally what bourgeois society means, while the rubric also requires naming a value. Make that expectation audible. “Chi guidava la società borghese dell’Ottocento? Indica anche un valore importante per questa classe.”

> Learner · “La borghesia, quelli che possedevano le fabbriche e le banche.”
>
> Tutor · “Hai identificato chi guidava la società. Quale valore era importante per loro?”
>
> Learner · “Il risparmio.”
>
> Tutor · “Sì, il risparmio. Hai collegato la classe sociale a uno dei suoi valori.”

Record the first attempt separately from the repaired one. For each core criterion distinguish present, missing, contradicted and unclear, with a matching phrase where available. Never invent evidence for a missing point. Let the learner flag a mistaken correction. Keep deterministic checks for exact tasks.

[OpenRouter’s Jev comparison](https://openrouter.ai/blog/tutorials/jev-vs-llm-as-a-judge/) suggests a useful experiment for narrow decisions. Test “Does the answer name a valid bourgeois value?” per criterion. Generate follow-ups from authored prompts where possible. Retain the existing grader for nuanced interpretation until evidence supports a change.

Build a labelled set of 60 Italian answers across 12 prompts, including paraphrases, omissions, contradictions, plausible but wrong answers and dictation errors. Keep whole prompts out of tuning for the final comparison. Compare current grading, criterion-level grading with the same model, and Jev on the same examples. Inspect false passes and false failures separately, missed misconceptions, useful next prompts, end-to-end wait and cost per completed answer including retries. Treat uncertain cases as clarification requests. Use synthetic or consented examples before sending anything to a new provider.

## Release decision

Pilot three Storia topics, one Matematica procedure and one Informatica task. Compare against similar untouched topics over two weeks. Track locally, without recording answer content for analytics.

- **Starting** · How many openings lead to an attempted answer? How long until the first meaningful action? Count abandoned starts.
- **Returning** · Can the learner close the tab mid-answer, reopen tomorrow and continue without retyping or choosing a plan?
- **Learning** · After one day and a week, can the learner answer a fresh equivalent prompt unaided? Include an oral explanation and a transfer problem.
- **Friction** · Note where the learner stops, has to decide what to do next, or disputes the correction. Ask once at the end of the pilot which moments still felt heavy.

Expand only if starting and returning get easier while independent recall holds up. If starts improve but recall falls, inspect hint leakage and missing independent practice before rewriting more lessons. For one learner these observations guide iteration, not population-level conclusions.
