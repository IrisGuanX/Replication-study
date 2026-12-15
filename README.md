# Arithmetic Color-Cue Salience Pilot

A browser-based experiment on how color cues affect arithmetic expression reconstruction and problem solving. The pilot uses jsPsych 8.3.0, exports a local CSV, and can send the same CSV to DataPipe.

## Overview

The pilot uses a within-participant design. Each task includes three example problems, one per color condition, drawn from a separate item set. Trial order is randomized independently within each task. In the current pilot, each example item has a fixed color condition.

## Task Structure

1. **Welcome.** Set the visual mask duration, which defaults to 300 ms, and click **Start**.
2. **Red–green color vision screening.** A placeholder reserves the position of the screening before task instructions.
3. **Problem Reconstruction.** Each trial starts with a numbered ready screen. Click **Show expression** to present the expression for 500 ms, followed by a grayscale noise mask. Then drag the shuffled digits and operators into the seven response slots and submit the reconstructed expression.
4. **Short break.**
5. **Problem Solving.** View each expression and submit its numerical answer.
6. **Completion and background questionnaire.** Download the CSV, check DataPipe upload status, and open the Qualtrics questionnaire if its link is configured.

## Stimuli and Color Conditions

Each expression contains four single-digit operands, one multiplication or division sign, and two addition or subtraction signs. The color manipulation targets the multiplication or division sign and its two adjacent operands. All other symbols use the baseline green. The fixed RGB values come from Table 1 of the study preregistration.

| Condition | Target operator and operands | Other symbols |
| --- | --- | --- |
| No cue | `#008800` | `#008800` |
| Low contrast | `#006600` | `#008800` |
| High contrast | `#003300` | `#008800` |

The reconstruction tiles use a neutral color. To compare the three stimulus conditions with the same expression, open [the local color preview](http://127.0.0.1:8000/index.html?preview=cues).

## File Structure

```text
.
├── index.html              # Browser entry point
├── experiment.js           # Tasks, item sets, settings, and data export
├── style.css               # Experiment and drag-and-drop layout
├── vendor/
│   └── jspsych-8.3.0.js    # Bundled jsPsych runtime
└── README.md
```

## Session ID and Qualtrics Integration

The experiment generates a random `session_id` for each new run and uses it in the CSV and filename. To enable the questionnaire link, publish the survey in Qualtrics and set `qualtricsSurveyUrl` in `experiment.js` to the published survey URL. The completion screen opens the survey in a new tab. The current implementation does not pass `session_id` to Qualtrics, so the exported datasets do not yet share a join field.

## Data Collection

Each completed run produces one CSV named `arithmetic-study-pilot-<session_id>.csv` with one row per submitted task trial. **Download CSV** saves a local copy. If `dataPipeExperimentId` is configured, the completion screen automatically sends the same CSV to DataPipe. Responses are uploaded at the end of the run, so an abandoned run does not produce a DataPipe file.

| Column | Description |
| --- | --- |
| `session_id` | Random ID shared by all rows in a run |
| `task` | `reconstruction` or `solving` |
| `item_id` | ID of the presented item |
| `cue` | `none`, `low`, or `high` |
| `cue_hex`, `baseline_hex` | Target and baseline colors |
| `response_raw` | Submitted tile sequence or numerical entry |
| `correct` | Whether the submitted sequence or numerical value matches the answer |
| `rt_ms` | Time from response screen onset to submission, in milliseconds |
| `stimulus` | Original expression |
| `stimulus_duration_ms` | Scheduled reconstruction stimulus duration |
| `mask_duration_ms` | Configured reconstruction mask duration |
| `shuffled_tokens` | Initial order of the reconstruction tiles |

The last three columns are blank for solving trials. Reconstruction RT excludes the ready screen, stimulus, and mask.

### Test a DataPipe upload

1. Connect a storage provider in DataPipe and create a dedicated pilot project. Copy its **Experiment ID** into `dataPipeExperimentId` in `experiment.js`. Turn on **Accept new data** in that project. [DataPipe setup guide](https://pipe.jspsych.org/getting-started)
2. Complete the six example trials. **DataPipe saved** confirms that the file was stored. If the page shows that DataPipe accepted the file for later delivery, wait for DataPipe to finish delivery and check the storage folder.
3. Open the storage folder from the DataPipe project dashboard and find the filename shown on the completion screen. Confirm that the CSV contains six task rows.
4. If DataPipe shows `INVALID_DATA`, review the project's **Validation** settings against the CSV columns above. For an initial pilot test, you can temporarily disable validation, then click **Retry upload** on the same completion screen. Use **Download CSV** to keep a local copy.

For a local-only run, set `dataPipeExperimentId` to an empty string before starting.

## Running the Experiment

**Locally.** From the project folder, run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/index.html](http://127.0.0.1:8000/index.html) in Chrome. jsPsych is bundled, so there is no package installation. DataPipe uploads and the Qualtrics questionnaire require an internet connection.

**Hosted.** Deploy the files, including `vendor/`, to an HTTPS static host. Participants use the hosted experiment URL.

## Pilot Status

The current build contains six example trials and a screening placeholder. Before participant collection, add the approved screening materials, replace the pilot items with the planned 45 trials per task, configure the published questionnaire, and confirm a test upload in the intended storage folder.

README structure adapted from [Nick Vest's Biogames example](https://github.com/n-vest/biogames).
