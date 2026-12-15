"use strict";

const display = document.querySelector("#experiment");
const stimulusDurationMs = 500;
const defaultMaskDurationMs = 300;
const pilotQualtricsSurveyUrl = "https://ufl.qualtrics.com/jfe/form/SV_42Zl4FhErlSmUBg";
const participantQualtricsSurveyUrl = "https://ufl.qualtrics.com/jfe/form/SV_bK2QB9Hc8ykXghM";
const pilotDataPipeExperimentId = "sQimqRH0tVMX";
const participantDataPipeExperimentId = "XBFqga2QiGOe";
// Pre-registration, Table 1: vary only the green channel.
const cueColors = { none: "#008800", low: "#006600", high: "#003300" };
const cueLabels = { none: "No cue", low: "Low contrast", high: "High contrast" };

function renderStimulus(item) {
  const tokens = item.expression.split(" ");
  const operator = tokens.findIndex((token) => token === "×" || token === "÷");
  return `<div class="stimulus">${tokens.map((token, index) => {
    const color = Math.abs(index - operator) <= 1 ? cueColors[item.cue] : cueColors.none;
    return `<span style="color: ${color}">${token}</span>`;
  }).join(" ")}</div>`;
}

function showCuePreview() {
  const expression = arithmeticItems[0].expression;
  display.innerHTML = `
    <section class="panel cue-preview">
      <h1>Color cue salience</h1>
      ${Object.entries(cueColors).map(([cue, color]) => `
        <figure>
          <figcaption>${cueLabels[cue]} · ${color}</figcaption>
          ${renderStimulus({ expression, cue })}
        </figure>
      `).join("")}
      <a href="./index.html">Open experiment</a>
    </section>`;
}

function showPilotSetup() {
  display.innerHTML = `
    <section class="panel">
      <h1>Pilot Setup</h1>
      <p>For research team testing only. This setup page is outside the participant task sequence.</p>
      <form>
        <label for="mask-duration">Visual mask duration (ms)</label>
        <input id="mask-duration" type="number" min="0" max="2147483647"
               step="1" value="${defaultMaskDurationMs}" required>
        <label for="pilot-question-count">Questions per task</label>
        <input id="pilot-question-count" type="number" min="1" max="${arithmeticItems.length}"
               step="1" value="3" required>
        <label class="pilot-upload-option">
          <input id="pilot-test-upload" type="checkbox">
          Upload this test run to DataPipe
        </label>
        <div><button type="submit">Continue to welcome</button></div>
      </form>
    </section>`;

  display.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    showWelcome(
      display.querySelector("#mask-duration").valueAsNumber,
      display.querySelector("#pilot-question-count").valueAsNumber,
      display.querySelector("#pilot-test-upload").checked,
    );
  });
}

function showWelcome(maskDurationMs = defaultMaskDurationMs, pilotQuestionCount = null, uploadPilotTest = false) {
  const isPilot = pilotQuestionCount !== null;
  const qualtricsSurveyUrl = isPilot ? pilotQualtricsSurveyUrl : participantQualtricsSurveyUrl;
  display.innerHTML = `
    <section class="panel welcome-panel" aria-labelledby="welcome-heading">
      <div class="welcome-intro">
        <h1 id="welcome-heading">Welcome to the Arithmetic Study</h1>
        <p>This study looks at how people read, remember, and solve arithmetic expressions on a screen.</p>
        <p>You’ll see instructions before each task and can pause between blocks. When you’re ready, select <strong>Start</strong>.</p>
      </div>
      <section class="welcome-flow" aria-labelledby="welcome-flow-heading">
        <h2 id="welcome-flow-heading">What to expect</h2>
        <ol>
          <li><strong>Color vision screening</strong> <span>Complete a red–green color vision check.</span></li>
          <li><strong>Problem Reconstruction</strong> <span>View an expression briefly, then recreate it by arranging tiles.</span></li>
          <li><strong>Problem Solving</strong> <span>Solve arithmetic expressions and enter your answers.</span></li>
          <li><strong>Background questionnaire</strong> <span>Finish with a short Qualtrics questionnaire about your background and math coursework.</span></li>
        </ol>
      </section>
      <button class="welcome-start" type="button">Start</button>
    </section>`;

  display.querySelector("button").addEventListener("click", () => {
    display.replaceChildren();
    const dataPipeExperimentId = isPilot ? pilotDataPipeExperimentId : participantDataPipeExperimentId;
    const sessionId = crypto.randomUUID();
    const studyId = crypto.randomUUID();
    const csvFilename = isPilot
      ? `arithmetic-study-pilot-test-${sessionId}.csv`
      : `arithmetic-study-${sessionId}.csv`;
    const jsPsych = initJsPsych({
      display_element: display,
      on_finish: () => {
        jsPsych.getDisplayElement().innerHTML = `
          <section class="panel">
            <h1>${isPilot ? "Pilot complete" : "Background questionnaire"}</h1>
            <p id="survey-status"></p>
            <p id="upload-status" role="status"></p>
            <button id="retry-upload" type="button" hidden>Retry upload</button>
            ${isPilot ? "" : `<p class="session-reference">Session reference <code>${sessionId}</code></p>`}
          </section>`;
        const finish = jsPsych.getDisplayElement();
        const status = finish.querySelector("#survey-status");
        if (qualtricsSurveyUrl) {
          const surveyUrl = new URL(qualtricsSurveyUrl);
          surveyUrl.searchParams.set("session_id", sessionId);
          surveyUrl.searchParams.set("study_id", studyId);
          const link = document.createElement("a");
          link.href = surveyUrl.href;
          link.textContent = "Open Qualtrics questionnaire";
          link.target = "_blank";
          link.rel = "noopener";
          status.append(link);
        } else {
          status.textContent = "The background questionnaire is unavailable. Please contact the study team.";
        }
        const results = jsPsych.data.get()
          .filterCustom((row) => row.task)
          .filterColumns(["session_id", "task", "block", "item_id", "cue", "cue_hex", "baseline_hex", "response_raw", "correct", "rt_ms", "study_id",
            "stimulus", "stimulus_duration_ms", "mask_duration_ms", "shuffled_tokens"]);

        const uploadStatus = finish.querySelector("#upload-status");
        const retry = finish.querySelector("#retry-upload");
        if (isPilot && !uploadPilotTest) {
          uploadStatus.textContent = "Pilot run complete. Responses from this run are not uploaded.";
          return;
        }
        if (!dataPipeExperimentId.trim()) {
          uploadStatus.textContent = "Automatic saving is unavailable. Please contact the study team.";
          return;
        }

        const upload = async () => {
          retry.hidden = true;
          uploadStatus.textContent = "Uploading results to DataPipe…";
          try {
            const response = await fetch("https://pipe.jspsych.org/api/data/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                experimentID: dataPipeExperimentId.trim(),
                filename: csvFilename,
                data: results.csv(),
              }),
              signal: AbortSignal.timeout(65000),
            });
            if (response.status === 201 || response.status === 202) {
              uploadStatus.textContent = response.status === 201
                ? `DataPipe saved ${csvFilename}.`
                : `DataPipe accepted ${csvFilename} and will retry delivery automatically.`;
              return;
            }
            const body = await response.json();
            if (body.error === "FILE_EXISTS" || body.error === "OSF_FILE_EXISTS") {
              uploadStatus.textContent = `DataPipe already has a file named ${csvFilename}.`;
              return;
            }
            throw new Error(body.error || `HTTP ${response.status}`);
          } catch (error) {
            uploadStatus.textContent = `Upload could not be confirmed (${error.message}). Please retry before closing this page.`;
            retry.hidden = false;
          }
        };
        retry.addEventListener("click", upload);
        void upload();
      },
    });
    jsPsych.data.addProperties({ session_id: sessionId, study_id: studyId });
    let reconstructionQuestionNumber = 0;

    class ReconstructionPlugin {
      static info = {
        name: "problem-reconstruction", version: "1.0.0",
        parameters: { item: { type: jsPsychModule.ParameterType.OBJECT } },
      };

      trial(element, trial) {
        const { item } = trial;
        const questionNumber = ++reconstructionQuestionNumber;
        const stimulus = item.expression;
        const stimulusTokens = stimulus.split(" ");
        let shuffledTokens;
        do {
          shuffledTokens = jsPsych.randomization.shuffle(stimulusTokens);
        } while (shuffledTokens.join(" ") === stimulus);

        const showResponse = () => {
          element.innerHTML = `
            <section class="panel">
              <h1>Reconstruct the expression</h1>
              <p>Drag each tile into a slot to recreate the expression from left to right.</p>
              <ul class="tile-row" id="tile-bank" aria-label="Shuffled numbers and operators">
                ${shuffledTokens.map((token, index) => `
                  <li class="tile-home"><span class="tile" id="tile-${index}" draggable="true">${token}</span></li>
                `).join("")}
              </ul>
              <form>
                <ol class="tile-row" aria-label="Original expression">
                  ${stimulusTokens.map(() => '<li class="answer-slot"></li>').join("")}
                </ol>
                <button type="submit" disabled>Submit</button>
              </form>
            </section>`;

          const responseStartedAt = performance.now();
          const panel = element.querySelector(".panel");
          const bank = panel.querySelector("#tile-bank");
          const slots = [...panel.querySelectorAll(".answer-slot")];
          const homes = new Map([...bank.querySelectorAll(".tile")].map((tile) => [tile, tile.parentElement]));
          const submit = panel.querySelector('button[type="submit"]');
          let draggedTile = null;

          panel.addEventListener("dragstart", (event) => {
            if (!homes.has(event.target)) return;
            draggedTile = event.target;
            event.dataTransfer.setData("text/plain", draggedTile.id);
            event.dataTransfer.effectAllowed = "move";
          });
          panel.addEventListener("dragend", () => { draggedTile = null; });
          panel.addEventListener("dragover", (event) => {
            if (draggedTile && event.target.closest(".answer-slot, #tile-bank")) {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
            }
          });
          panel.addEventListener("drop", (event) => {
            const destination = event.target.closest(".answer-slot, #tile-bank");
            if (!destination || !draggedTile) return;
            event.preventDefault();
            const source = draggedTile.parentElement;
            if (destination === source) return;

            if (destination === bank) {
              homes.get(draggedTile).append(draggedTile);
            } else {
              const displacedTile = destination.firstElementChild;
              if (displacedTile) {
                const returnTo = source.matches(".answer-slot") ? source : homes.get(displacedTile);
                returnTo.append(displacedTile);
              }
              destination.append(draggedTile);
            }
            draggedTile = null;
            submit.disabled = !slots.every((slot) => slot.firstElementChild);
          });
          panel.querySelector("form").addEventListener("submit", (event) => {
            event.preventDefault();
            if (submit.disabled) return;
            const rtMs = performance.now() - responseStartedAt;
            const rawResponse = slots.map((slot) => slot.textContent).join(" ");
            jsPsych.finishTrial({
              task: "reconstruction",
              block: item.block,
              item_id: item.id,
              cue: item.cue,
              cue_hex: cueColors[item.cue],
              baseline_hex: cueColors.none,
              response_raw: rawResponse,
              correct: rawResponse === stimulus,
              rt_ms: Math.round(rtMs),
              stimulus,
              stimulus_duration_ms: stimulusDurationMs,
              mask_duration_ms: maskDurationMs,
              shuffled_tokens: shuffledTokens.join(" "),
            });
          });
        };

        let mask;
        if (maskDurationMs > 0) {
          mask = document.createElement("div");
          mask.className = "white-mask";
          mask.setAttribute("aria-hidden", "true");
        }

        element.innerHTML = `
          <section class="panel">
            <p class="question-progress">Question ${questionNumber} of ${pilotQuestionCount ?? arithmeticItems.length}</p>
            <h1>Ready for the next expression?</h1>
            <button type="button">Show expression</button>
          </section>`;
        const readyButton = element.querySelector("button");
        readyButton.focus({ preventScroll: true });
        readyButton.addEventListener("click", () => {
          element.innerHTML = renderStimulus(item);
          jsPsych.pluginAPI.setTimeout(() => {
            if (!mask) {
              showResponse();
              return;
            }
            element.replaceChildren(mask);
            jsPsych.pluginAPI.setTimeout(showResponse, maskDurationMs);
          }, stimulusDurationMs);
        }, { once: true });
      }
    }

    class ContinuePlugin {
      static info = { name: "continue-screen", version: "1.0.0", parameters: {} };

      trial(element, trial) {
        const { heading, message, button, steps } = trial.data;
        element.innerHTML = `
          <section class="panel${steps ? " instruction-panel" : ""}">
            <h1>${heading}</h1>
            <p class="screen-description">${message}</p>
            ${steps ? `<ol class="instruction-steps">${steps.map(({ title, detail }) => `
              <li><strong>${title}</strong><p>${detail}</p></li>
            `).join("")}</ol>` : ""}
            <button type="button">${button}</button>
          </section>`;
        element.querySelector("button").addEventListener("click", () => jsPsych.finishTrial(), { once: true });
      }
    }

    class SolvingPlugin {
      static info = {
        name: "problem-solving", version: "1.0.0",
        parameters: { item: { type: jsPsychModule.ParameterType.OBJECT } },
      };

      trial(element, trial) {
        const { item } = trial;
        element.innerHTML = `
          <section class="panel">
            <h1>Solve the expression</h1>
            ${renderStimulus(item)}
            <form>
              <label for="solution">Your answer</label>
              <input id="solution" type="number" step="any" required autocomplete="off">
              <div><button type="submit">Submit</button></div>
            </form>
          </section>`;
        const startedAt = performance.now();
        const input = element.querySelector("#solution");
        input.focus();
        input.form.addEventListener("submit", (event) => {
          event.preventDefault();
          if (!input.reportValidity()) return;
          jsPsych.finishTrial({
            task: "solving",
            block: item.block,
            item_id: item.id,
            cue: item.cue,
            cue_hex: cueColors[item.cue],
            baseline_hex: cueColors.none,
            stimulus: item.expression,
            response_raw: input.value,
            correct: input.valueAsNumber === item.answer,
            rt_ms: Math.round(performance.now() - startedAt),
          });
        });
      }
    }

    const screen = (heading, message, button = "Continue", steps) => ({
      type: ContinuePlugin, data: { heading, message, button, steps },
    });
    const colorVisionScreening = screen(
      "Color vision screening",
      "The red–green color vision screening is not included in this pilot. Select Continue pilot to proceed to the arithmetic tasks.",
      "Continue pilot",
    );
    const fullBlocks = [[], [], []];
    const cueOrder = jsPsych.randomization.shuffle(Object.keys(cueColors));
    const positionOrder = jsPsych.randomization.shuffle([1, 3, 5]);
    for (const [cueIndex, cue] of cueOrder.entries()) {
      for (const [positionIndex, position] of positionOrder.entries()) {
        const items = arithmeticItems.filter((item) => {
          const operator = item.expression.split(" ")[position];
          return item.cue === cue && (operator === "×" || operator === "÷");
        });
        jsPsych.randomization.shuffle(items).forEach((item, index) => {
          const blockIndex = (cueIndex + positionIndex + index) % fullBlocks.length;
          fullBlocks[blockIndex].push({ ...item, block: blockIndex + 1 });
        });
      }
    }
    const questionCount = pilotQuestionCount ?? arithmeticItems.length;
    const blocks = [];
    let remainingQuestions = questionCount;
    for (const items of fullBlocks) {
      if (remainingQuestions === 0) break;
      const count = Math.min(remainingQuestions, items.length);
      if (count === items.length) {
        blocks.push(items);
      } else {
        const byCue = cueOrder.map((cue) => jsPsych.randomization.shuffle(items.filter((item) => item.cue === cue)));
        blocks.push(Array.from({ length: count }, (_, index) => byCue[index % byCue.length][Math.floor(index / byCue.length)]));
      }
      remainingQuestions -= count;
    }
    const taskBlocks = (heading, type) => blocks.flatMap((items, index) => [
      screen(
        heading,
        `Block ${index + 1} of ${blocks.length} · ${items.length} ${items.length === 1 ? "question" : "questions"}. ${index > 0 ? "You may take a short break here. " : ""}Select Start block when you are ready.`,
        "Start block",
      ),
      {
        timeline: [{ type, item: jsPsych.timelineVariable("item") }],
        timeline_variables: items.map((item) => ({ item })),
        randomize_order: true,
      },
    ]);
    const taskLength = `You will complete ${questionCount} ${questionCount === 1 ? "question" : "questions"} in ${blocks.length} ${blocks.length === 1 ? "block" : "blocks"}.`;
    const reconstruction = {
      timeline: [
        screen("Problem Reconstruction", taskLength, "Continue", [
          {
            title: "View the expression",
            detail: `Select <strong>Show expression</strong> when you’re ready. The expression will appear briefly${maskDurationMs > 0 ? ", followed by a visual mask" : ""}.`,
          },
          { title: "Recreate what you saw", detail: "Drag the number and symbol tiles into the slots from left to right, in the original order." },
          { title: "Check and submit", detail: "You can rearrange the tiles before selecting <strong>Submit</strong>. Fill all seven slots to continue." },
        ]),
        ...taskBlocks("Problem Reconstruction", ReconstructionPlugin),
      ],
    };
    const shortBreak = screen("Short break", "You have completed Problem Reconstruction. Take a short break and select Continue when you are ready to begin Problem Solving.");
    const solving = {
      timeline: [
        screen("Problem Solving", taskLength, "Continue", [
          { title: "Solve the problem", detail: "Work as quickly and accurately as you can." },
          { title: "Enter your answer", detail: "Type your final numerical answer and select <strong>Submit</strong>." },
        ]),
        ...taskBlocks("Problem Solving", SolvingPlugin),
      ],
    };
    const timeline = [colorVisionScreening, reconstruction, shortBreak, solving];
    jsPsych.run(timeline);
  }, { once: true });
}

const isLocalPreviewRoot = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname)
  && location.pathname === "/";
if (new URLSearchParams(location.search).get("preview") === "cues") {
  showCuePreview();
} else if (isLocalPreviewRoot) {
  location.replace("./pilot.html");
} else if (typeof initJsPsych === "function") {
  if (display.dataset.mode === "pilot") {
    showPilotSetup();
  } else {
    showWelcome();
  }
} else {
  display.textContent = "Could not load jsPsych. Check that the vendor folder is next to index.html.";
}
