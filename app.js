const modes = {
  focus: { label: "Focus", inputId: "focus-length" },
  short: { label: "Short Break", inputId: "short-length" },
  long: { label: "Long Break", inputId: "long-length" },
};

const state = {
  mode: "focus",
  isRunning: false,
  remainingSeconds: 25 * 60,
  totalSeconds: 25 * 60,
  timerId: null,
  completedFocus: 0,
  focusMinutes: 0,
};

const circumference = 2 * Math.PI * 104;

const elements = {
  timeDisplay: document.querySelector("#time-display"),
  modeLabel: document.querySelector("#mode-label"),
  startButton: document.querySelector("#start-button"),
  resetButton: document.querySelector("#reset-button"),
  skipButton: document.querySelector("#skip-button"),
  modeButtons: document.querySelectorAll(".mode-button"),
  ring: document.querySelector("#ring-progress"),
  completedCount: document.querySelector("#completed-count"),
  focusMinutes: document.querySelector("#focus-minutes"),
  currentRound: document.querySelector("#current-round"),
  statusText: document.querySelector("#status-text"),
  cycleDots: document.querySelectorAll(".cycle-dot"),
  inputs: {
    focus: document.querySelector("#focus-length"),
    short: document.querySelector("#short-length"),
    long: document.querySelector("#long-length"),
  },
};

elements.ring.style.strokeDasharray = circumference;

function getModeSeconds(mode) {
  const input = elements.inputs[mode];
  const minutes = Number.parseInt(input.value, 10);
  const clamped = Number.isFinite(minutes)
    ? Math.min(Number(input.max), Math.max(Number(input.min), minutes))
    : Number(input.defaultValue);

  input.value = clamped;
  return clamped * 60;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function render() {
  const elapsed = state.totalSeconds - state.remainingSeconds;
  const progress = state.totalSeconds === 0 ? 0 : elapsed / state.totalSeconds;

  elements.timeDisplay.textContent = formatTime(state.remainingSeconds);
  elements.modeLabel.textContent = modes[state.mode].label;
  elements.startButton.textContent = state.isRunning ? "Pause" : "Start";
  elements.completedCount.textContent = state.completedFocus;
  elements.focusMinutes.textContent = state.focusMinutes;
  elements.currentRound.textContent = (state.completedFocus % 4) + 1;
  elements.statusText.textContent = state.isRunning ? "Running" : "Ready";
  elements.ring.style.strokeDashoffset = circumference * progress;

  elements.modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === state.mode);
  });

  elements.cycleDots.forEach((dot, index) => {
    dot.classList.toggle("filled", index < state.completedFocus % 4);
  });

  document.body.classList.toggle("break-mode", state.mode === "short");
  document.body.classList.toggle("long-mode", state.mode === "long");
  document.title = `${formatTime(state.remainingSeconds)} - ${modes[state.mode].label}`;
}

function setMode(mode, shouldReset = true) {
  state.mode = mode;
  state.totalSeconds = getModeSeconds(mode);

  if (shouldReset) {
    state.remainingSeconds = state.totalSeconds;
  }

  render();
}

function stopTimer() {
  window.clearInterval(state.timerId);
  state.timerId = null;
  state.isRunning = false;
}

function startTimer() {
  state.isRunning = true;
  elements.statusText.textContent = "Running";
  state.timerId = window.setInterval(() => {
    state.remainingSeconds -= 1;

    if (state.remainingSeconds <= 0) {
      completeMode();
      return;
    }

    render();
  }, 1000);

  render();
}

function toggleTimer() {
  if (state.isRunning) {
    stopTimer();
    render();
    return;
  }

  startTimer();
}

function completeMode() {
  const finishedMode = state.mode;
  stopTimer();

  if (finishedMode === "focus") {
    const focusLength = getModeSeconds("focus") / 60;
    state.completedFocus += 1;
    state.focusMinutes += focusLength;
    setMode(state.completedFocus % 4 === 0 ? "long" : "short");
  } else {
    setMode("focus");
  }

  elements.statusText.textContent = "Complete";
}

function resetTimer() {
  stopTimer();
  setMode(state.mode);
}

function skipTimer() {
  completeMode();
}

elements.startButton.addEventListener("click", toggleTimer);
elements.resetButton.addEventListener("click", resetTimer);
elements.skipButton.addEventListener("click", skipTimer);

elements.modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    stopTimer();
    setMode(button.dataset.mode);
  });
});

Object.entries(elements.inputs).forEach(([mode, input]) => {
  input.addEventListener("change", () => {
    const seconds = getModeSeconds(mode);

    if (mode === state.mode && !state.isRunning) {
      state.totalSeconds = seconds;
      state.remainingSeconds = seconds;
      render();
    }
  });
});

setMode("focus");
