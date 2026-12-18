# Arithmetic Color-Cue Salience Study

This browser-based jsPsych 8.3.0 pilot examines how **perceptual color cue salience** influences performance on **Problem Solving (PS)** and **Problem Reconstruction (PR)**. The color cues vary in contrast to emphasize the multiplication or division operator and its adjacent operands. Before the arithmetic tasks, participants complete a **Vision Screening** section with a color vision check, two self-report questions and a contrast discrimination task. After completing both tasks, participants are asked to fill out a short demographic questionnaire in Qualtrics.

## Quick start

| Entry | Intended use | Assignment and saving |
|---|---|---|
| [Pilot setup](https://irisguanx.github.io/Replication-study/pilot.html) | Research team and reviewer walkthroughs | Choose a counterbalance number manually. Download a CSV at the end. Upload to the pilot DataPipe project is opt-in and off by default. |
| [Palette preview](https://irisguanx.github.io/Replication-study/pilot.html?preview=cues) | Compare the three greens on the same expression | Opens a standalone preview. |
| [Participant study](https://irisguanx.github.io/Replication-study/) | Single shared recruitment URL | **Continue to study** on the color vision check page requests a condition from the participant DataPipe project. Completing the tasks automatically attempts an upload to that project. |

For a short walkthrough, open [Pilot 1](https://irisguanx.github.io/Replication-study/pilot.html?cb=1), set **Solving trials** and **Reconstruction trials** to **3** and leave the upload checkbox clear. This gives one trial per cue in each arithmetic task, and four contrast comparisons. [Pilot 2](https://irisguanx.github.io/Replication-study/pilot.html?cb=2) shows a different assignment.

| Pilot number | Task order | PS block order | PR block order |
|---|---|---|---|
| 1 | PS → PR | Mono → Low → High | Low → High → Mono |
| 2 | PR → PS | High → Low → Mono | Mono → High → Low |

To run locally, start a static server from the repository root and open [127.0.0.1:8000/pilot.html](http://127.0.0.1:8000/pilot.html). The local root redirects to the pilot.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Experimental procedure

| Stage | Default flow |
|---|---|
| **Vision Screening** | **1. Color Vision Check** — After selecting **Start**, identify the number in a colored dot plate or indicate that you see no number. Review the feedback and select **Continue to study**. Responses to this check are not saved.<br><br>**2. Vision self-report** — Two questions ask about known color vision deficiency and normal or corrected-to-normal vision. Both are recorded on a single vision row.<br><br>**3. Contrast discrimination task** — Choose the darker of two green digits, both 8, using the on-screen buttons or arrow keys. Four randomized trials include two low- and two high-contrast comparisons. Within each contrast, the darker digit appears equally often on each side. Digits are visible for 500 ms and responses remain available after they disappear. Trials have no feedback or adaptive adjustment. |
| Problem Solving | Enter and submit a numerical answer while the expression is visible. The app scores it against the item key. |
| Problem Reconstruction | Select **Show expression**, view it for 500 ms, then see a blank white mask for 300 ms by default. Rebuild the expression by dragging all seven shuffled tiles into slots and submit the ordered sequence. Exact accuracy is computed offline. |
| Background Questionnaire | Download the task CSV and open the appropriate Qualtrics background questionnaire. The questionnaire opens in a new tab. |

Both arithmetic tasks default to **27 trials each**, in **three blocks of nine** with one cue condition per block. The assignment determines task order and each task’s block order. Break screens appear before each block and between the two tasks. The app samples items within each cue condition across the three possible positions of the multiplication or division operator and shuffles the selected items within the block. Reusing an assignment reproduces the order of tasks and cues at the same counts. Item selection, presentation order, and reconstruction tile arrangement can vary.

The pilot allows separate PS and PR counts from 1 to 27 and a configurable reconstruction mask (0 skips it). Counts that do not divide evenly by three give extra trials to the earliest blocks in the assigned sequence. Counts below three use only the first one or two cues.

### Vision Screening — Color Vision Check

In both versions of the study, the color vision check is the first step of Vision Screening. It follows the welcome page and precedes the vision self-report and contrast discrimination task.

> **What number do you see in the circle of colored dots?**
>
> [Preview the pilot check](https://irisguanx.github.io/Replication-study/pilot.html?preview=vision) · [Preview the participant check](https://irisguanx.github.io/Replication-study/?preview=vision)
>
> Enter the number you see, or select **I don’t see a number**.

The pilot uses a custom dot plate and gives immediate feedback. The app does not save the response or use it to determine eligibility. The screening plate, display conditions and scoring criteria have yet to be finalized. Neither preview link requests a DataPipe condition.

### Question Bank

**Final item selection is pending.** The prototype uses **27 provisional expressions per task**, with nine per cue condition. The [solving bank](arithmetic-items.js) and [reconstruction bank](reconstruction-items.js) form 27 matched pairs. A default run presents all 27 expressions for each task. Each reconstruction variant changes all four operands while retaining the matched solving expression’s operator sequence and cue condition. `source_id` links the pair.

### Color Cues

In the monochromatic condition, all symbols use the baseline green. In the low- and high-contrast conditions, the multiplication or division operator and its two adjacent operands appear in a darker green. All other symbols retain the baseline green. This rule applies to both tasks.

| Condition | Code | sRGB | Nominal L* | Nominal ΔE76 from baseline |
|---|---|---|---:|---:|
| Monochromatic | `none` | `#5A8058` | 50 | 0 |
| Low contrast | `low` | `#426740` | 40 | 10 |
| High contrast | `high` | `#2A4F2A` | 30 | 20 |

The nominal targets use a* = −22 and b* = 18. Actual display output has yet to be measured.

## Assignment and recruitment

1. In [DataPipe admin](https://pipe.jspsych.org/admin), open the **participant** experiment, enable condition assignment, and set **72 conditions**. Save and verify the setting before recruitment. Also verify data acceptance, storage and CSV validation separately. The app cannot detect a configured count below 72.
2. Share the same [participant study link](https://irisguanx.github.io/Replication-study/) with everyone. Opening the welcome page and viewing the color vision check consume no condition. On **Continue to study**, DataPipe returns a zero-based condition (0–71). The app adds one and computes the corresponding schedule with [counterbalance.js](counterbalance.js). [assignments.csv](assignments.csv) is the reference table. The participant entry ignores `cb` overrides. Pilot assignments are manual even when pilot uploads are enabled.
3. Keep the condition count fixed during collection. Each aligned group of six slots contains three PS-first and three PR-first assignments and all six cue orders for each task. The 72-slot cycle crosses both task orders with all six PS and all six PR cue orders.

The [100-start forecast](plan-100.csv) assumes the first condition is 0 and each start requests one new assignment. After 72 starts, slots 1–28 repeat. The forecast gives **50 PS-first and 50 PR-first starts**, with each cue order appearing **16 or 17 times per task**. Recruitment has no automatic cutoff. Track unique completed participants and observed order counts separately. Earlier requests, dropped sessions and fresh starts can change the realized distribution. A condition request can consume a slot even if the run never finishes or the response is lost. Disabling and re-enabling assignment does not reset the DataPipe counter.

If assignment fails, the participant sees an error and the app stops without automatic retry or random assignment. Starting again after a same-tab reload before completion reuses the cached participant ID and condition, but generates new session and study IDs and restarts the experiment. A new tab or device can get a fresh assignment. Use the pilot for routine testing to avoid consuming participant slots. See the [DataPipe assignment guide](https://pipe.jspsych.org/docs/experiments/conditions) and [API reference](https://pipe.jspsych.org/docs/api).

## CSV, DataPipe and Qualtrics

The current CSV schema is **`pilot-5`**. A default complete run exports **59 rows** (1 vision, 4 contrast, 27 PS and 27 PR). Instruction, break and setup screens are excluded. The completion page provides a CSV download in both modes. If an upload fails or cannot be confirmed, use **Retry upload** on that page. DataPipe acceptance for deferred delivery is reported separately from confirmation that the file was saved.

Pilot and participant modes use separate DataPipe projects and separate Qualtrics links. Both survey links pass `participant_id`, `session_id` and `study_id` as URL parameters. Configure those names as embedded data in Qualtrics before collecting linked responses. Questionnaire responses are collected in Qualtrics.

| Fields | Meaning |
|---|---|
| `session_id`, `study_id`, `participant_id` | Session and study IDs are generated per run. Use `session_id` to link a run to its questionnaire and to join rows within the CSV. The participant ID is an assignment UUID and is not a verified or persistent person ID across fresh assignments. |
| `assignment_source`, `datapipe_condition`, `allocation_number`, `balance_slot` | Assignment mode, raw DataPipe condition (blank for pilot), one-based allocation number, and wrapped schedule slot (1–72). Allocation numbers and slots can repeat. |
| `task_order`, `solving_order`, `reconstruction_order` | Task and cue sequences separated by `>`. The value `none` denotes monochromatic. |
| `item_id`, `source_id`, `operator_position`, `trial_index`, `block`, `trial_in_task` | Item and matched source identifiers, one-based operator position, zero-based jsPsych timeline index (may skip screens), block, and within-task trial number. |
| `stimulus`, `response_raw`, `shuffled_tokens`, `correct`, `rt_ms` | Presented stimulus, submitted answer, initial reconstruction tile order, accuracy and reaction time. The raw reconstruction accuracy cell is blank. |
| `phase`, `darker_side`, `left_hex`, `right_hex` | Contrast practice/test indicator, side with the darker digit and the colors shown. |
| `cue`, `cue_hex`, `baseline_hex`, `stimulus_duration_ms`, `mask_duration_ms` | Cue code, displayed colors and timing settings where applicable. |
| `color_deficiency`, `corrected_vision` | Vision self-reports stored on the vision row. |

RT runs from the displayed expression to submission in PS, from appearance of the response tiles to submission in PR, and from stimulus onset to the left/right choice in contrast discrimination. These timing windows differ by task.

Preserve the raw export and run the scorer with a new destination filename:

```sh
python3 score.py raw.csv analysis.csv
```

The scorer joins vision responses by `session_id`, drops vision rows and any practice rows from older exports, and marks reconstruction correct only when the entire ordered token sequence matches the original expression after whitespace splitting. A complete default session yields **52 analysis rows**. Use the raw stimulus, response and tile order for later error coding.

## Repository checks

Run from the repository root. Python 3 and Node.js are required for the item verification.

```sh
node verify-balance.js
python3 verify-items.py
```

The balance check verifies the 72-slot schedule and the 100-start forecast. The item check verifies the 27 aligned pairs, the 54 distinct expressions, and their answer keys. Both entry pages load the bundled jsPsych library from `vendor/`. The task implementation, styles and scoring are in [experiment.js](experiment.js), [style.css](style.css) and [score.py](score.py).

## Decisions before participant collection

- Confirm the green palette, measured contrast trial count, and how discrimination will be scored and used in analysis. The pilot applies no automatic exclusion threshold.
- Obtain the original study’s question bank. Use ChatGPT to draft an **isomorphic item set** based on the original items, then verify that each draft preserves the relevant arithmetic structure and follows the item rules. The prototype uses a subset of the previous item set pending final item selection.
- **Question count TBD.** The pilot currently includes 27 questions per task (27 for Problem Solving and 27 for Problem Reconstruction).
- Decide whether to keep vision questions in the experiment or move them into Qualtrics. [vision-qualtrics.txt](vision-qualtrics.txt) is an Advanced TXT import draft. Ishihara plates are pending a choice of source, permission, plate count (two or four), and scoring. Plate-based eligibility screening is not implemented.
- Verify the participant DataPipe configuration and the Qualtrics identifier linkage before sharing the recruitment URL.
