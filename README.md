# Arithmetic color cue study

[Research pilot](https://irisguanx.github.io/Replication-study/pilot.html) · [Palette](https://irisguanx.github.io/Replication-study/pilot.html?preview=cues) · [Participant entry](https://irisguanx.github.io/Replication-study/)

## Current release · pilot-5

Both GitHub Pages entries use 24 Problem Solving (PS) trials and 24 Problem Reconstruction (PR) trials by default. Each task contains three blocks of eight. DataPipe selects the schedule row that determines task order and the color sequence within each task. Individual items are still sampled and shuffled within blocks. Reusing a number reproduces the assigned orders, but the exact items can change.

| Entry | How to use it | DataPipe at completion |
|---|---|---|
| [Pilot setup](https://irisguanx.github.io/Replication-study/pilot.html) | Preview the allocation, change counts or mask duration, and test the flow | Off by default. Opt in only for a pilot upload. |
| [Participant entry](https://irisguanx.github.io/Replication-study/index.html) | Send everyone the same participant URL. Start requests the next condition. | Automatic upload to the participant project |

### Quick check for reviewers

Open [Pilot 1](https://irisguanx.github.io/Replication-study/pilot.html?cb=1) and [Pilot 2](https://irisguanx.github.io/Replication-study/pilot.html?cb=2) to compare assignments. For a short walkthrough, set both arithmetic counts to 3 and measured comparisons per contrast to 2. Keep upload unchecked. This gives four practice comparisons, four measured comparisons, and one item per color per arithmetic task.

| Number | Task order | PS blocks | PR blocks |
|---|---|---|---|
| 1 | PS → PR | Mono → Low → High | Low → High → Mono |
| 2 | PR → PS | High → Low → Mono | Mono → High → Low |

For local testing, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/pilot.html. Leave the upload checkbox clear for a local CSV only. The participant page automatically submits to the participant DataPipe project. Pilot uploads use the pilot project. Both pages link to their respective Qualtrics surveys with participant_id, session_id and study_id. Verify acceptance of the new CSV schema before collection.

## Recruitment target · 100 participants

Use the [same participant link](https://irisguanx.github.io/Replication-study/) for everyone. Keep DataPipe at **72 conditions**. The [100-start forecast](plan-100.csv) assumes the first request returns 0 and each participant requests one assignment. After the first 72 starts the schedule repeats slots 1–28. This gives 50 PS-first and 50 PR-first assignments. Each task’s six color orders occur 16 or 17 times each.

The target is tracked by the research team. There is no automatic cutoff. A planned start is neither an ID nor a completed case. Track unique completed participants and actual order counts in exported data. Prior requests, restarts and attrition can change the observed distribution.

## Counterbalancing

**Before recruitment** open [DataPipe](https://pipe.jspsych.org/admin), select the participant experiment (not the pilot), enable Condition assignment and set the number of conditions to **72**. Save and verify the setting. Separately check Accept new data, storage, validation and the new CSV fields. The app cannot detect a smaller configured count. Do not change the count mid-study.

Share only https://irisguanx.github.io/Replication-study/ with participants. Opening the welcome page uses no condition. On Start, DataPipe returns 0–71 in a fixed cycle. The app adds 1 to select a row of [assignments.csv](assignments.csv). The participant page ignores cb overrides. Pilot uses manual assignment only, even with uploads enabled.

Each aligned group of six slots (1–6, 7–12, etc.) covers all six block orders for each task, with three PS-first and three PR-first starts. Every full 72-slot cycle covers both task orders crossed with both sets of six block orders. A request consumes a slot even if the person drops out or a network response is lost. Switching assignment off and on does not reset the counter. Monitor counts among completed cases. Never use the participant Start button for routine testing.

Assignment errors stop the run. No random fallback or automatic retry occurs. In the same tab a reload before completion reuses the saved participant ID and slot, restarting the trial flow with a new session ID. Trial progress is not restored. Closing the tab or using another device can produce a fresh assignment. Do not duplicate tabs or reuse unfinished tabs across participants. Use the [official assignment guide](https://pipe.jspsych.org/docs/experiments/conditions) and [API reference](https://pipe.jspsych.org/docs/api). Run `node verify-balance.js` to check the schedule.

## Protocol and Test TBD decisions

1. Two vision self-reports precede the tasks. The prototype asks them locally. Import vision-qualtrics.txt using Qualtrics advanced TXT import into a draft, configure embedded participant_id, session_id and study_id, and decide where to administer the questions before removing duplicates. Test TBD · Ishihara source plates, two versus four, permission to display and scoring. No plates or eligibility exclusions are active.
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
| `schema_version` | Current value is `pilot-5`. |
| `allocation_number`, `balance_slot` | One-based assignment and schedule slot. These repeat across participants. |
| `participant_id` | Random UUID for the assignment, not a verified identity. |
| `assignment_source`, `datapipe_condition` | datapipe with the raw zero-based condition, or pilot_manual with a blank condition. |
| `session_id`, `study_id` | New identifiers per run. |
| `task_order`, `solving_order`, `reconstruction_order` | Actual sequences for this run, separated by `>`. The value `none` denotes monochromatic. |
| `color_deficiency`, `corrected_vision` | Self-reports recorded on the vision row and joined to trial rows during scoring. |
| `stimulus`, `response_raw`, `shuffled_tokens` | The presented expression, submitted response and initial tile arrangement for reconstruction. |


Keep the raw file. Run `python3 score.py raw.csv analysis.csv` with a fresh destination. A full run contains 93 rows (1 vision, 4 practice, 40 test, 24 solving, 24 reconstruction). The analysis file joins self-reports by session_id, drops vision and practice rows, and retains 88 trials. Reconstruction correct is blank in raw data. Offline scoring compares the full ordered response_raw tokens to stimulus, ignoring whitespace only. Keep raw strings for error coding.

Use session_id as the run identifier. study_id is also generated per run. No persistent person identifier is assumed. Use task_order, solving_order, reconstruction_order, trial_index (zero-based including intervening screens), block and trial_in_task to recover presentation. item_id identifies each stimulus and source_id links arithmetic pairs. operator_position counts operator slots from 1. Contrast phase distinguishes practice from test. darker_side and left_hex/right_hex identify the displayed pair. rt_ms starts at response availability for reconstruction and at stimulus presentation for solving and discrimination. Analyze reaction times from real sessions only.
