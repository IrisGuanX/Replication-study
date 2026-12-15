"use strict";

const display = document.querySelector("#experiment");
const defaultArithmeticCount = 24;
const stimulusDurationMs = 500;
const defaultMaskDurationMs = 300;
const pilotQualtricsSurveyUrl = "https://ufl.qualtrics.com/jfe/form/SV_42Zl4FhErlSmUBg";
const participantQualtricsSurveyUrl = "https://ufl.qualtrics.com/jfe/form/SV_bK2QB9Hc8ykXghM";
const pilotDataPipeExperimentId = "sQimqRH0tVMX";
const participantDataPipeExperimentId = "XBFqga2QiGOe";
// Pre-registration, Table 1: vary only the green channel.
const cueColors = { none: "#5A8058", low: "#426740", high: "#2A4F2A" };
const cueLabels = { none: "Monochromatic", low: "Low contrast", high: "High contrast" };

function renderStimulus(item) {
  const tokens = item.expression.split(" ");
  const operator = tokens.findIndex((token) => token === "×" || token === "÷");
  return `<div class="stimulus">${tokens.map((token, index) => {
    const color = Math.abs(index - operator) <= 1 ? cueColors[item.cue] : cueColors.none;
    return `<span style="color: ${color}">${token}</span>`;
  }).join(" ")}</div>`;
}

function showVisionPreview(onContinue) {
  display.innerHTML = `
    <section class="panel">
      <h1>Color vision screening example</h1>
      <p>This demonstration uses a made-up plate. It does not assess color vision or save your answer.</p>
      <canvas width="300" height="300" style="max-width:100%; height:auto"
        role="img" aria-label="A number formed by colored dots inside a circle"></canvas>
      <form>
        <label for="vision-example-answer">What number do you see in the circle of colored dots?</label>
        <input id="vision-example-answer" type="text" inputmode="numeric" autocomplete="off" required>
        <button type="submit">Check answer</button>
        <button type="button" id="vision-example-skip">I don’t see a number</button>
      </form>
      <p role="status"></p>
      ${onContinue
        ? '<button type="button" id="vision-example-continue">Continue to study</button>'
        : `<a href="${display.dataset.mode === "pilot" ? "./pilot.html" : "./index.html"}">Back to study</a>`}
    </section>`;

  if (onContinue) {
    const next = display.querySelector("#vision-example-continue");
    next.addEventListener("click", () => onContinue(next), { once: true });
  }

  const canvas = display.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const digit = ["01110", "11011", "11011", "01110", "11011", "11011", "01110"];
  const background = ["#638155", "#7c945f", "#91a46d"];
  const foreground = ["#b86246", "#cd7858", "#df9169"];
  for (let row = 0; row < 25; row++) {
    for (let column = 0; column < 25; column++) {
      if (Math.hypot(row - 12, column - 12) > 12) continue;
      const digitRow = Math.floor((row - 5) / 2);
      const digitColumn = Math.floor((column - 7) / 2);
      const palette = digit[digitRow]?.[digitColumn] === "1" ? foreground : background;
      ctx.fillStyle = palette[(row * 7 + column * 11) % palette.length];
      ctx.beginPath();
      ctx.arc(18 + column * 11, 18 + row * 11, 4 + ((row + column) % 3) * 0.45, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  const answer = display.querySelector("#vision-example-answer");
  const status = display.querySelector('[role="status"]');
  display.querySelector("form").addEventListener("submit", event => {
    event.preventDefault();
    status.textContent = answer.value.trim() === "8"
      ? "The example number is 8. This is practice only."
      : "This example plate contains an 8.";
  });
  display.querySelector("#vision-example-skip").addEventListener("click", () => {
    status.textContent = "This example plate contains an 8.";
  });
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
      <a href="./pilot.html">Open experiment</a>
    </section>`;
}

const code = new URLSearchParams(location.search).get("cb");
const assignedNumber = /^[1-9][0-9]{0,8}$/.test(code) ? Number(code) : null;

function showPilotSetup() {
  display.innerHTML = `
    <section class="panel">
      <h1>Pilot Setup</h1>
      <p>For research team testing only. This setup page is outside the participant task sequence.</p>
      <form>
        <label for="allocation">Counterbalance number</label>
        <input id="allocation" type="number" min="1" max="999999999" value="${assignedNumber ?? 1}" required>
        <p id="allocation-preview"></p>
        <label for="mask-duration">Visual mask duration (ms)</label>
        <input id="mask-duration" type="number" min="0" max="2147483647"
               step="1" value="${defaultMaskDurationMs}" required>
        <label for="pilot-question-count">Solving trials</label>
        <input id="pilot-question-count" type="number" min="1" max="${arithmeticItems.length}"
               step="1" value="${defaultArithmeticCount}" required>
        <label for="rec-count">Reconstruction trials</label>
        <input id="rec-count" type="number" min="1" max="45" value="${defaultArithmeticCount}" required>
        <label for="pairs">Measured comparisons per contrast</label>
        <input id="pairs" type="number" min="2" max="20" step="2" value="20" required>
        <p>Four practice comparisons come first.</p>
        <details><summary>Test TBD · Review notes</summary>
          <p>Full run · ${defaultArithmeticCount} solving and ${defaultArithmeticCount} reconstruction trials. Confirm counts, source items, green palette and contrast scoring. No exclusion threshold is applied.</p>
          <p>Ishihara plates (2 or 4) and scoring await review. Vision questions are currently asked here pending Qualtrics setup.</p>
          <a href="?preview=cues" target="_blank">Compare the three greens</a>
          <p><a href="?preview=vision">Try the color vision example</a></p>
        </details>
        <label class="pilot-upload-option">
          <input id="pilot-test-upload" type="checkbox">
          Upload this test run to DataPipe
        </label>
        <div><button type="submit">Continue to welcome</button></div>
      </form>
    </section>`;

  const allocation = display.querySelector("#allocation");
  allocation.oninput = () => {
    const preview = display.querySelector("#allocation-preview");
    preview.textContent = "";
    if (!allocation.validity.valid) return;
    const a = assignmentFor(allocation.valueAsNumber);
    preview.textContent = a.order.map(task => (task === "solving" ? "PS" : "PR") +
      " · " + a[task].map(x => x === "none" ? "mono" : x).join(" → ")).join(" / ");
  };
  allocation.oninput();
  display.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    showWelcome(
      display.querySelector("#mask-duration").valueAsNumber,
      display.querySelector("#pilot-question-count").valueAsNumber,
      display.querySelector("#pilot-test-upload").checked,
      display.querySelector("#rec-count").valueAsNumber,
      display.querySelector("#pairs").valueAsNumber,
      allocation.valueAsNumber,
    );
  });
}

const pendingKey = "arithmetic-pending-v5-" + participantDataPipeExperimentId;

async function participantAssignment() {
  // Reuse the order after a same-tab reload. Never retry a POST automatically.
  const saved = sessionStorage.getItem(pendingKey);
  if (saved) {
    const prior = JSON.parse(saved);
    if (Number.isInteger(prior.condition) && prior.condition >= 0 && prior.condition < 72 &&
        typeof prior.participantId === "string" && prior.participantId.length === 36) return prior;
    sessionStorage.removeItem(pendingKey);
  }
  const participantId = crypto.randomUUID();
  const response = await fetch("https://pipe.jspsych.org/api/condition/", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({experimentID: participantDataPipeExperimentId}),
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json();
  if (response.status !== 200 || result.error || !Number.isInteger(result.condition) ||
      result.condition < 0 || result.condition >= 72) {
    throw new Error(result.error || "Invalid condition response");
  }
  const assignment = {participantId, condition: result.condition};
  sessionStorage.setItem(pendingKey, JSON.stringify(assignment));
  return assignment;
}

function showWelcome(maskDurationMs = defaultMaskDurationMs, pilotQuestionCount = null, uploadPilotTest = false, recCount = defaultArithmeticCount, pairCount = 20, allocationNumber = null) {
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
          <li><strong>Vision and contrast</strong> <span>Try a color vision example, answer two vision questions, then choose the darker of two digits.</span></li>
          <li><strong>Arithmetic tasks</strong> <span>Solve problems and reconstruct expressions in your assigned task order.</span></li>
          <li><strong>Background questionnaire</strong> <span>Finish with a short Qualtrics questionnaire about your background and math coursework.</span></li>
        </ol>
      </section>
      <button class="welcome-start" type="button">Start</button>
    </section>`;

  const start = display.querySelector(".welcome-start");
  start.addEventListener("click", () => showVisionPreview(beginStudy), { once: true });

  async function beginStudy(next) {
    next.disabled = true;
    let participantId, condition = null;
    if (!isPilot) {
      next.textContent = "Preparing your session…";
      try {
        ({participantId, condition} = await participantAssignment());
        allocationNumber = condition + 1;
      } catch (error) {
        console.error("Condition assignment failed", error);
        display.innerHTML = `<section class="panel" role="alert"><h1>Unable to start</h1>
          <p>We could not assign your session. Please contact the research team before trying again.</p></section>`;
        return;
      }
    } else {
      participantId = crypto.randomUUID();
    }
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
        if (!isPilot) sessionStorage.removeItem(pendingKey);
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
          surveyUrl.searchParams.set("participant_id", participantId);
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
            "stimulus", "stimulus_duration_ms", "mask_duration_ms", "shuffled_tokens", "trial_index", "task_order", "solving_order", "reconstruction_order",
            "source_id", "operator_position", "trial_in_task", "phase", "darker_side", "left_hex", "right_hex",
            "color_deficiency", "corrected_vision", "schema_version", "allocation_number", "balance_slot", "participant_id", "assignment_source", "datapipe_condition"]);

        const download = document.createElement("a");
        download.textContent = "Download CSV";
        download.href = URL.createObjectURL(new Blob([results.csv()], {type:"text/csv;charset=utf-8"}));
        download.download = csvFilename;
        finish.querySelector(".panel").append(download);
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
              source_id: item.source_id || item.id,
              operator_position: item.expression.split(" ").findIndex(x => "×÷".includes(x)) / 2 + 0.5,
              trial_in_task: item.number,
              item_id: item.id,
              cue: item.cue,
              cue_hex: cueColors[item.cue],
              baseline_hex: cueColors.none,
              response_raw: rawResponse,
              // Exact match is calculated offline from the submitted tokens.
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
            <p class="question-progress">Question ${questionNumber} of ${recCount}</p>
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
              source_id: item.source_id || item.id,
              operator_position: item.expression.split(" ").findIndex(x => "×÷".includes(x)) / 2 + 0.5,
              trial_in_task: item.number,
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
    const shuffle = xs => jsPsych.randomization.shuffle([...xs]);
    const allocation = assignmentFor(allocationNumber);
    const order = allocation.order;
    const plans = {};
    for (const task of order) {
      const solving = task === "solving";
      const bank = solving ? arithmeticItems : reconstructionItems;
      const count = solving ? pilotQuestionCount ?? defaultArithmeticCount : recCount;
      let number = 0;
      plans[task] = allocation[task].slice(0, count).map((cue, i) => {
        const size = Math.floor(count / 3) + Number(i < count % 3);
        const groups = shuffle([1,3,5]).map(pos => shuffle(bank.filter(x =>
          x.cue === cue && ["×","÷"].includes(x.expression.split(" ")[pos]))));
        const subset = Array.from({length:size}, (_, k) => groups[k % 3].pop());
        return shuffle(subset).map(item => ({...item, block:i+1, number:++number}));
      });
    }
    const sequence = task => plans[task].map(items => items[0].cue).join(">");
    jsPsych.data.addProperties({schema_version: "pilot-5", participant_id: participantId,
      assignment_source: isPilot ? "pilot_manual" : "datapipe", datapipe_condition: condition, allocation_number: allocationNumber, balance_slot: allocation.slot, task_order:order.join(">"),
      solving_order:sequence("solving"), reconstruction_order:sequence("reconstruction")});

    class Vision {
      static info = {name:"vision-report", version:"1.0.0", parameters:{}};
      trial(el) {
        const question = (name, title) => `<label for="${name}">${title}</label>
          <select id="${name}" name="${name}" required><option value="">Select a response</option>
          <option>Yes</option><option>No</option><option>Unsure</option><option>Prefer not to answer</option></select>`;
        el.innerHTML = `<section class="panel vision"><h1>About your vision</h1><form>
          ${question("color_deficiency","Do you have a known color vision deficiency?")}
          ${question("corrected_vision","Is your vision normal or corrected to normal with glasses or contact lenses?")}
          <button>Continue</button></form></section>`;
        el.querySelector("form").onsubmit = e => {
          e.preventDefault();
          jsPsych.finishTrial({task:"vision", ...Object.fromEntries(new FormData(e.target))});
        };
      }
    }

    class Contrast {
      static info = {name:"contrast", version:"1.0.0", parameters:{item:{type:jsPsychModule.ParameterType.OBJECT}}};
      trial(el, {item}) {
        const {phase, cue, darker_side, trial_in_task, total} = item;
        const color = side => side === darker_side ? cueColors[cue] : cueColors.none;
        el.innerHTML = `<section class="panel contrast">
          <small>${phase === "practice" ? "Practice" : "Comparison"} · ${trial_in_task} of ${total}</small>
          <h1>Which symbol is darker?</h1>
          <div class="choices">${["Left","Right"].map(side => `<button disabled data-side="${side}">
          <span aria-hidden="true" style="color:${color(side)}">8</span>${side}</button>`).join("")}</div>
          <p role="status">Use the left or right arrow key, or click a side.</p></section>`;
        const buttons = [...el.querySelectorAll("button")];
        const hide = () => el.querySelectorAll("span").forEach(x => x.style.visibility = "hidden");
        let answer, rt, start, expired = false;
        function finish() {
          const correct = answer === darker_side;
          const done = () => jsPsych.finishTrial({task:"contrast", phase, cue, darker_side,
            item_id:phase+"-"+trial_in_task, trial_in_task, response_raw:answer, correct, rt_ms:rt,
            stimulus:"8 8", stimulus_duration_ms:stimulusDurationMs, cue_hex:cueColors[cue],
            baseline_hex:cueColors.none, left_hex:color("Left"), right_hex:color("Right")});
          if (phase === "practice") {
            el.querySelector("p").textContent = correct ? "Correct" : "The darker digit was on the " + darker_side.toLowerCase() + ".";
          } else el.querySelector("p").textContent = "";
          jsPsych.pluginAPI.setTimeout(done, phase === "practice" ? 750 : 300);
        }
        function choose(side) {
          if (answer) return;
          answer = side;
          rt = Math.round(performance.now()-start);
          document.removeEventListener("keydown", key);
          buttons.forEach(b => b.disabled = true);
          if (expired) finish();
        }
        function key(e) {
          if (!e.repeat && ["ArrowLeft","ArrowRight"].includes(e.key)) {
            e.preventDefault();
            choose(e.key.slice(5));
          }
        }
        requestAnimationFrame(() => {
          start = performance.now();
          document.addEventListener("keydown",key);
          buttons.forEach(b => { b.disabled = false; b.onclick = () => choose(b.dataset.side); });
          jsPsych.pluginAPI.setTimeout(() => { hide(); expired = true; if (answer) finish(); }, stimulusDurationMs);
        });
      }
    }
    function comparisons(n, phase) {
      const pairs = ["low","high"].flatMap(cue => Array.from({length:n}, (_,i) =>
        ({cue, darker_side:i%2 ? "Left" : "Right"})));
      return shuffle(pairs).map((pair,i) => ({type:Contrast, item:{...pair, phase, trial_in_task:i+1, total:pairs.length}}));
    }
    const taskBlocks = (task, type) => plans[task].flatMap((items, i) => [
      screen(task === "solving" ? "Problem Solving" : "Problem Reconstruction",
        `Block ${i+1} of ${plans[task].length} · ${items.length} trial(s). Take a break if needed.`, "Start block"),
      ...items.map(item => ({type, item})),
    ]);
    const taskLength = task => `You will complete ${plans[task].flat().length} trials across ${plans[task].length} block(s).`;
    const reconstruction = {
      timeline: [
        screen("Problem Reconstruction", taskLength("reconstruction"), "Continue", [
          {
            title: "View the expression",
            detail: `Select <strong>Show expression</strong> when you’re ready. The expression will appear briefly${maskDurationMs > 0 ? ", followed by a visual mask" : ""}.`,
          },
          { title: "Recreate what you saw", detail: "Drag the number and symbol tiles into the slots from left to right, in the original order." },
          { title: "Check and submit", detail: "You can rearrange the tiles before selecting <strong>Submit</strong>. Fill all seven slots to continue." },
        ]),
        ...taskBlocks("reconstruction", ReconstructionPlugin),
      ],
    };
    const shortBreak = screen("Short break", "One arithmetic task is complete. Take a break, then select Continue for the next task.");
    const solving = {
      timeline: [
        screen("Problem Solving", taskLength("solving"), "Continue", [
          { title: "Solve the problem", detail: "Work as quickly and accurately as you can." },
          { title: "Enter your answer", detail: "Type your final numerical answer and select <strong>Submit</strong>." },
        ]),
        ...taskBlocks("solving", SolvingPlugin),
      ],
    };
    const tasks = { solving, reconstruction };
    const timeline = [{type: Vision}, screen("Which symbol is darker?",
      "Two green 8s will appear for half a second. Select Left or Right, or use the arrow keys. You’ll get feedback on four practice trials. Then complete " + pairCount * 2 + " comparisons.", "Start practice"),
      ...comparisons(2, "practice"), screen("Ready for the comparisons?", "Choose the darker 8 as quickly and accurately as you can. There will be no feedback.", "Start comparisons"),
      ...comparisons(pairCount, "test"), tasks[order[0]], shortBreak, tasks[order[1]]];
    jsPsych.run(timeline);
  }
}

const isLocalPreviewRoot = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname)
  && location.pathname === "/";
const previewMode = new URLSearchParams(location.search).get("preview");
if (previewMode === "vision") {
  showVisionPreview();
} else if (previewMode === "cues") {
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
