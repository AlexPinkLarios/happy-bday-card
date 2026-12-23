const frequencies = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392,
  A4: 440,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
};

const status = document.querySelector("#status");
const progress = document.querySelector("#progress");
const progressDots = [...progress.querySelectorAll(".progress-dot")];
const pianoKeys = [...document.querySelectorAll(".piano-key")];
const listenButton = document.querySelector("#listen-button");
const resetButton = document.querySelector("#reset-button");
const birthdayMessage = document.querySelector("#birthday-message");

let melody = [];
let currentNote = 0;
let audioContext;
let playbackTimeout;

function setStatus(message, state = "") {
  status.textContent = message;
  status.classList.remove("is-error", "is-success");
  if (state) status.classList.add(`is-${state}`);
}

function updateProgress() {
  progressDots.forEach((dot, index) => {
    dot.classList.toggle("is-complete", index < currentNote);
  });
  progress.setAttribute(
    "aria-label",
    `Progreso de la melodía, ${currentNote} de ${melody.length} notas`,
  );
}

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Tu navegador no puede reproducir audio.");
  }
  audioContext ??= new AudioContextClass();
  return audioContext;
}

async function playTone(note, duration = 0.42, startAt) {
  const context = getAudioContext();
  if (context.state === "suspended") await context.resume();

  const start = startAt ?? context.currentTime;
  const fundamental = frequencies[note];
  const volume = context.createGain();
  const tone = context.createOscillator();
  const overtone = context.createOscillator();
  const overtoneVolume = context.createGain();

  tone.type = "sine";
  tone.frequency.setValueAtTime(fundamental, start);
  overtone.type = "triangle";
  overtone.frequency.setValueAtTime(fundamental * 2, start);

  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.22, start + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  overtoneVolume.gain.setValueAtTime(0.0001, start);
  overtoneVolume.gain.exponentialRampToValueAtTime(0.035, start + 0.025);
  overtoneVolume.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  tone.connect(volume);
  overtone.connect(overtoneVolume);
  volume.connect(context.destination);
  overtoneVolume.connect(context.destination);
  tone.start(start);
  overtone.start(start);
  tone.stop(start + duration);
  overtone.stop(start + duration);
}

function flashKey(key) {
  key.classList.add("is-pressed");
  window.setTimeout(() => key.classList.remove("is-pressed"), 150);
}

async function handleNote(note, key) {
  if (!melody.length || currentNote === melody.length) return;

  flashKey(key);
  try {
    await playTone(note, 0.5);
  } catch (error) {
    setStatus(error.message, "error");
    return;
  }

  if (note !== melody[currentNote]) {
    currentNote = 0;
    updateProgress();
    birthdayMessage.hidden = true;
    setStatus("Esa no era… ¡la melodía vuelve a empezar!", "error");
    return;
  }

  currentNote += 1;
  updateProgress();
  if (currentNote === melody.length) {
    setStatus("¡Melodía completada!", "success");
    birthdayMessage.hidden = false;
    return;
  }
  setStatus(`¡Muy bien! ${currentNote} de ${melody.length} notas.`, "success");
}

function resetMelody() {
  currentNote = 0;
  updateProgress();
  birthdayMessage.hidden = true;
  setStatus("Escucha la melodía y repítela en el piano.");
}

async function playMelody() {
  if (!melody.length) return;
  window.clearTimeout(playbackTimeout);
  listenButton.disabled = true;
  setStatus("Escucha con atención…");

  try {
    const context = getAudioContext();
    if (context.state === "suspended") await context.resume();
    const beat = 0.52;
    melody.forEach((note, index) => {
      playTone(note, 0.39, context.currentTime + index * beat);
    });
    playbackTimeout = window.setTimeout(() => {
      listenButton.disabled = false;
      setStatus("Ahora repítela en el piano.");
    }, melody.length * beat * 1000);
  } catch (error) {
    listenButton.disabled = false;
    setStatus(error.message, "error");
  }
}

async function loadMelody() {
  try {
    const response = await fetch("./data/melody.json");
    if (!response.ok) throw new Error("No se pudo cargar la melodía.");
    const config = await response.json();
    if (
      config.noteCount !== 9 ||
      !Array.isArray(config.sequence) ||
      config.sequence.length !== config.noteCount ||
      !config.sequence.every((note) => Object.hasOwn(frequencies, note))
    ) {
      throw new Error("La melodía no tiene un formato válido.");
    }
    melody = config.sequence;
    pianoKeys.forEach((key) => {
      key.addEventListener("click", () => handleNote(key.dataset.note, key));
    });
    listenButton.disabled = false;
    resetButton.disabled = false;
    updateProgress();
  } catch (error) {
    setStatus(error.message, "error");
    listenButton.disabled = true;
    resetButton.disabled = true;
  }
}

document.addEventListener("keydown", (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
  const key = pianoKeys.find((pianoKey) => pianoKey.dataset.key === event.key.toLowerCase());
  if (key) {
    event.preventDefault();
    handleNote(key.dataset.note, key);
  }
});

listenButton.disabled = true;
resetButton.disabled = true;
listenButton.addEventListener("click", playMelody);
resetButton.addEventListener("click", resetMelody);
loadMelody();
