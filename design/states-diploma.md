## State Inventory

Each state is drawn on the penna page "Wireframes", frame "Stati mancanti", under the same number.

| # | Where | State | Sees | Can do | Recovery and timing | Severity |
|---|---|---|---|---|---|---|
| 11 | Every screen | Saving fails | A notice "Non riesco a salvare"; the answer stays on screen | Riprova | Retries by itself every 5 s, up to 3 times; the answer is never cleared | Critical |
| 7 | Every task | Offline, or no verdict from the language model within 10 s | The expected answer and its rubric points as a checklist | Tick the points he covered; Conferma | The self-mark stands as the result; code checks still run | Critical |
| 8 | Formula field | Formula cannot be read | The field outlined, one line naming the problem ("Manca una parentesi"); the forward button disabled | Fix the text | The line clears as soon as the formula reads | Critical |
| 6 | Every task | Answer being graded | The answer locked, the button showing "Correzione…" | Wait | Indicator after 300 ms; at 10 s the checklist of state 7 replaces it | Major |
| 4 | Oggi | A session was left open less than 30 min ago | A notice "Sessione a metà · Storia" above the lengths | Riprendi, or pick a new length | Resuming returns to the task after the last finished one; the open attempt is not kept. After 30 min the notice is gone and finished tasks are already saved | Major |
| 5 | Oggi, Materia | Placement test left midway | The subject row with progress and "Riprendi il test" | Resume | Answers given are kept with no time limit | Major |
| 3 | Oggi | Return after missed days | Today's share of reviews ("30 min oggi"); the total on request | Pick a length | The backlog is spread over the next sessions, lowest chance of recall first; no remark on the gap | Major |
| 9 | Esito | A verdict was contested | The step marked "Corretto da te"; the result updated | Annulla | Undo until the next task | Major |
| 10 | Esito | The question itself is wrong | "Segnala"; then "Domanda sospesa" | Annulla | The question is suspended and its past results stop counting; undo until the next task | Major |
| 1 | Oggi | First run, no subject started | "Da quale materia inizi?" with the subjects | Inizia on a subject | Opens that subject's placement test | Major |
| 2 | Oggi | Nothing due | "Ripassi di oggi finiti"; lengths that fit a lesson; 5 min unavailable | Pick a length for new lessons | — | Minor |
| 12 | Materia | A filter matches no topic | One line naming the empty result | Pick another filter | — | Minor |

## Edge Case Catalog

| Scenario | Now | Change | Severity |
|---|---|---|---|
| The same session open in two tabs or on two devices | Not handled | The second one opens Oggi with the notice of state 4; logs are merged by time | Major |
| Double press on Conferma | Not handled | The first press locks the button (state 6) | Major |
| Browser back during a session | Not handled | Back leaves the session like "Esci"; finished tasks are saved | Major |
| An answer far longer than expected (a pasted page) | Not handled | Explanation fields accept up to 1,500 characters and show the count from 1,200 | Minor |
| A topic title or formula too long for its row | Rows have a fixed height | Titles wrap to two lines; formulas scroll sideways inside their box | Minor |
| A subject with no lesson available and nothing due | Not handled | Its row on Oggi shows "In pari" and its "Studia" offers extra practice | Minor |

