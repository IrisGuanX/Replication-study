# Arithmetic color cue study

[Research pilot](https://irisguanx.github.io/Replication-study/pilot.html) · [Palette](https://irisguanx.github.io/Replication-study/pilot.html?preview=cues) · [Participant entry](https://irisguanx.github.io/Replication-study/)

## Current release · pilot-4

Both GitHub Pages entries use 24 Problem Solving (PS) trials and 24 Problem Reconstruction (PR) trials by default. Each task contains three blocks of eight. A numbered schedule now determines task order and the color sequence within each task. Individual items are still sampled and shuffled within blocks. Reusing a number reproduces the assigned orders, but the exact items can change.

| Entry | How to use it | DataPipe at completion |
|---|---|---|
| [Pilot setup](https://irisguanx.github.io/Replication-study/pilot.html) | Preview the allocation, change counts or mask duration, and test the flow | Off by default. Opt in only for a pilot upload. |
| [Participant entry](https://irisguanx.github.io/Replication-study/index.html) | Send the numbered participant link from the schedule. The plain page asks for a number. | Automatic upload to the participant project |

### Quick check for reviewers

Open [Pilot 1](https://irisguanx.github.io/Replication-study/pilot.html?cb=1) and [Pilot 2](https://irisguanx.github.io/Replication-study/pilot.html?cb=2) to compare assignments. For a short walkthrough, set both arithmetic counts to 3 and measured comparisons per contrast to 2. Keep upload unchecked. This gives four practice comparisons, four measured comparisons, and one item per color per arithmetic task.

| Number | Task order | PS blocks | PR blocks |
|---|---|---|---|
| 1 | PS → PR | Mono → Low → High | Low → High → Mono |
| 2 | PR → PS | High → Low → Mono | Mono → High → Low |

For local testing, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/pilot.html. Leave the upload checkbox clear for a local CSV only. The participant page automatically submits to the participant DataPipe project. Pilot uploads use the pilot project. Both pages link to their respective Qualtrics surveys with session_id and study_id. Verify acceptance of the new CSV schema before collection.

## Counterbalancing

The site does not reserve numbers automatically. Use one shared, private allocation log and issue rows from [assignments.csv](assignments.csv) in numeric order. Never commit participant names or the private log to this public repository. Send each person one participant_link. Use pilot_link for testing only. The participant entry without a cb parameter asks for the assigned number. Pilot defaults to 1 and lets the researcher change it. Keep your assignment log private. Numbers are not access tokens or personally identifying IDs. Reuse the same number for a restart and check for duplicate sessions.

The first 72 assignments cover all 2 × 6 × 6 joint orders. Each consecutive group starting at 1, 7, 13, etc. has three starts per task and all six color permutations for each task. Use new consecutive numbers beyond 72 (e.g. ?cb=73). The balance_slot repeats every 72, while allocation_number remains distinct. Independent assignment logs or gaps and attrition can unbalance completed cases. Track completion separately. Use at least three trials per task to see all conditions. Run `node verify-balance.js` to check the schedule.

## Protocol and Test TBD decisions

1. Two vision self-reports precede the tasks. The prototype asks them locally. Import vision-qualtrics.txt using Qualtrics advanced TXT import into a draft, configure embedded session_id and study_id, and decide where to administer the questions before removing duplicates. Test TBD · Ishihara source plates, two versus four, permission to display and scoring. No plates or eligibility exclusions are active.
2. Participants choose the darker 8 using a button or arrow key. Four practice comparisons include feedback. The default test randomly interleaves 20 low and 20 high comparisons, half darker on each side within contrast. Symbols appear for 500 ms, matching reconstruction. RT starts at display onset and responses remain available afterward. No adaptation. Test TBD · trial counts, scoring policy and analysis role.
3. Solving and reconstruction follow the assigned counterbalanced schedule. Items are randomly ordered within each block. The default participant run uses 24 solving items and 24 reconstruction items (8 per condition, sampled across operator positions). Pilot also defaults to 24 per task, with adjustable counts. Test TBD · final counts, matching to Nick’s original spreadsheet and item rules. The repository solving set is the provisional reference. Each of 45 reconstruction candidates changes all four operands while retaining operator order and cue assignment. Run `python3 verify-items.py` with Node installed to verify all pairs and keys.
4. The final page offers CSV download and the demographic questionnaire. No survey answers are collected on the experiment site.

## Palette for Avery’s review · Test TBD

| Cue | sRGB | Nominal L* | Nominal ΔE76 |
|---|---|---:|---:|
| none | #5A8058 | 50 | 0 |
| low | #426740 | 40 | 10 |
| high | #2A4F2A | 30 | 20 |

These are proposed targets at nominal a* −22 and b* 18, not measured display output. In both arithmetic tasks, the target green applies to × or ÷ and its adjacent operands. Remaining tokens use baseline green.

## CSV review

| Export fields | Interpretation |
|---|---|
| `schema_version` | Current value is `pilot-4`. |
| `allocation_number`, `balance_slot` | Number issued by the team and its position in the repeating 72-row schedule. Both are saved on every row. |
| `session_id`, `study_id` | New identifiers per run. Use the private log to reconcile restarts and participant identity. |
| `task_order`, `solving_order`, `reconstruction_order` | Actual sequences for this run, separated by `>`. The value `none` denotes monochromatic. |
| `color_deficiency`, `corrected_vision` | Self-reports recorded on the vision row and joined to trial rows during scoring. |
| `stimulus`, `response_raw`, `shuffled_tokens` | The presented expression, submitted response and initial tile arrangement for reconstruction. |


Keep the raw file. Run `python3 score.py raw.csv analysis.csv` with a fresh destination. A full run contains 93 rows (1 vision, 4 practice, 40 test, 24 solving, 24 reconstruction). The analysis file joins self-reports by session_id, drops vision and practice rows, and retains 88 trials. Reconstruction correct is blank in raw data. Offline scoring compares the full ordered response_raw tokens to stimulus, ignoring whitespace only. Keep raw strings for error coding.

Use session_id as the run identifier. study_id is also generated per run. No persistent person identifier is assumed. Use task_order, solving_order, reconstruction_order, trial_index (zero-based including intervening screens), block and trial_in_task to recover presentation. item_id identifies each stimulus and source_id links arithmetic pairs. operator_position counts operator slots from 1. Contrast phase distinguishes practice from test. darker_side and left_hex/right_hex identify the displayed pair. rt_ms starts at response availability for reconstruction and at stimulus presentation for solving and discrimination. Analyze reaction times from real sessions only.
