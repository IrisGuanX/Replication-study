# Arithmetic color cue study · December 11 review

[Research pilot](https://irisguanx.github.io/Replication-study/pilot.html) · [Palette](https://irisguanx.github.io/Replication-study/pilot.html?preview=cues) · [Participant entry](https://irisguanx.github.io/Replication-study/)

For local testing, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/pilot.html. Leave the upload checkbox clear for a local CSV only. The participant page automatically submits to the participant DataPipe project. Pilot uploads use the pilot project. Both pages link to their respective Qualtrics surveys with session_id and study_id. Verify acceptance of the new CSV schema before collection.

## Protocol and Test TBD decisions

1. Two vision self-reports precede the tasks. The prototype asks them locally. Import vision-qualtrics.txt using Qualtrics advanced TXT import into a draft, configure embedded session_id and study_id, and decide where to administer the questions before removing duplicates. Test TBD · Ishihara source plates, two versus four, permission to display and scoring. No plates or eligibility exclusions are active.
2. Participants choose the darker 8 using a button or arrow key. Four practice comparisons include feedback. The default test randomly interleaves 20 low and 20 high comparisons, half darker on each side within contrast. Symbols appear for 500 ms, matching reconstruction. RT starts at display onset and responses remain available afterward. No adaptation. Test TBD · trial counts, scoring policy and analysis role.
3. Solving and reconstruction run in random order. Each independently shuffles monochromatic, low and high blocks. Items are randomly ordered within each block. The default participant run uses 24 solving items and 24 reconstruction items (8 per condition, sampled across operator positions). Pilot also defaults to 24 per task, with adjustable counts. Test TBD · final counts, matching to Nick’s original spreadsheet and item rules. The repository solving set is the provisional reference. Each of 45 reconstruction candidates changes all four operands while retaining operator order and cue assignment. Run `python3 verify-items.py` with Node installed to verify all pairs and keys.
4. The final page offers CSV download and the demographic questionnaire. No survey answers are collected on the experiment site.

## Palette for Avery’s review · Test TBD

| Cue | sRGB | Nominal L* | Nominal ΔE76 |
|---|---|---:|---:|
| none | #5A8058 | 50 | 0 |
| low | #426740 | 40 | 10 |
| high | #2A4F2A | 30 | 20 |

These are proposed targets at nominal a* −22 and b* 18, not measured display output. In both arithmetic tasks, the target green applies to × or ÷ and its adjacent operands. Remaining tokens use baseline green.

## CSV review

Keep the raw file. Run `python3 score.py raw.csv analysis.csv` with a fresh destination. A full run contains 93 rows (1 vision, 4 practice, 40 test, 24 solving, 24 reconstruction). The analysis file joins self-reports by session_id, drops vision and practice rows, and retains 88 trials. Reconstruction correct is blank in raw data. Offline scoring compares the full ordered response_raw tokens to stimulus, ignoring whitespace only. Keep raw strings for error coding.

Use session_id as the run identifier. study_id is also generated per run. No persistent person identifier is assumed. Use task_order, solving_order, reconstruction_order, trial_index (zero-based including intervening screens), block and trial_in_task to recover presentation. item_id identifies each stimulus and source_id links arithmetic pairs. operator_position counts operator slots from 1. Contrast phase distinguishes practice from test. darker_side and left_hex/right_hex identify the displayed pair. rt_ms starts at response availability for reconstruction and at stimulus presentation for solving and discrimination. Analyze reaction times from real sessions only.
