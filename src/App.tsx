import { useEffect, useRef, useState } from "react";
import drummerImage from "./assets/kawa drums.jpeg";
import guitaristImage from "./assets/WhatsApp Image 2026-12-23 at 16.00.28.jpeg";
import song from "./song.json";
import "./App.css";

const whiteKeys = [
  { label: "Do", midi: 60, shortcut: "A" },
  { label: "Re", midi: 62, shortcut: "S" },
  { label: "Mi", midi: 64, shortcut: "D" },
  { label: "Fa", midi: 65, shortcut: "F" },
  { label: "Sol", midi: 67, shortcut: "G" },
  { label: "La", midi: 69, shortcut: "H" },
  { label: "Si", midi: 71, shortcut: "J" },
  { label: "Do", midi: 72, shortcut: "K" },
  { label: "Re", midi: 74, shortcut: "L" },
  { label: "Mi", midi: 76, shortcut: "Ñ" },
];

const blackKeys = [
  { name: "Do#", midi: 61, after: 0, shortcut: "W" },
  { name: "Re#", midi: 63, after: 1, shortcut: "E" },
  { name: "Fa#", midi: 66, after: 3, shortcut: "T" },
  { name: "Sol#", midi: 68, after: 4, shortcut: "Y" },
  { name: "La#", midi: 70, after: 5, shortcut: "U" },
  { name: "Do#", midi: 73, after: 7, shortcut: "O" },
  { name: "Re#", midi: 75, after: 8, shortcut: "P" },
];

const pianoKeys = [...whiteKeys, ...blackKeys];
const birthdayNotes = [
  { midi: 67, beats: 0.75 },
  { midi: 67, beats: 0.25 },
  { midi: 69, beats: 1 },
  { midi: 67, beats: 1 },
  { midi: 72, beats: 1 },
  { midi: 71, beats: 2 },
  { midi: 67, beats: 0.75 },
  { midi: 67, beats: 0.25 },
  { midi: 69, beats: 1 },
  { midi: 67, beats: 1 },
  { midi: 74, beats: 1 },
  { midi: 72, beats: 2 },
  { midi: 67, beats: 0.75 },
  { midi: 67, beats: 0.25 },
  { midi: 79, beats: 1 },
  { midi: 76, beats: 1 },
  { midi: 72, beats: 1 },
  { midi: 71, beats: 1 },
  { midi: 69, beats: 2 },
  { midi: 77, beats: 0.75 },
  { midi: 77, beats: 0.25 },
  { midi: 76, beats: 1 },
  { midi: 72, beats: 1 },
  { midi: 74, beats: 1 },
  { midi: 72, beats: 2 },
];

function App() {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState(
    "Sigue el eco y encuentra la melodía.",
  );
  const [result, setResult] = useState<"idle" | "wrong" | "won">("idle");
  const [activeNote, setActiveNote] = useState<number | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const birthdayTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (birthdayTimer.current !== null)
        window.clearTimeout(birthdayTimer.current);
    },
    [],
  );

  function playTone(midi: number, duration: number) {
    const context = audioContext.current ?? new AudioContext();
    audioContext.current = context;
    if (context.state === "suspended") void context.resume();

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = "triangle";
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function playNote(midi: number) {
    playTone(midi, 0.8);
    setActiveNote(midi);
    window.setTimeout(
      () => setActiveNote((current) => (current === midi ? null : current)),
      180,
    );
  }

  function pressNote(midi: number) {
    playNote(midi);
    if (result === "won") return;

    if (midi !== song.notes[progress]) {
      setProgress(0);
      setResult("wrong");
      setMessage("Esa no era. La melodía vuelve a empezar.");
      return;
    }

    const nextProgress = progress + 1;
    setProgress(nextProgress);
    if (nextProgress === song.notes.length) {
      setResult("won");
      setMessage("¡Lo lograste! La melodía es tuya.");
      startBirthdayLoop();
    } else {
      setResult("idle");
      setMessage("Bien. La siguiente nota te espera.");
    }
  }

  function startBirthdayLoop() {
    if (birthdayTimer.current !== null)
      window.clearTimeout(birthdayTimer.current);

    let noteIndex = 0;
    const secondsPerBeat = 60 / 116;
    const playNextNote = () => {
      const note = birthdayNotes[noteIndex];
      const duration = note.beats * secondsPerBeat;
      playTone(note.midi, duration * 0.88);
      noteIndex = (noteIndex + 1) % birthdayNotes.length;
      birthdayTimer.current = window.setTimeout(playNextNote, duration * 1000);
    };

    playNextNote();
  }

  function stopBirthdayLoop() {
    if (birthdayTimer.current !== null) {
      window.clearTimeout(birthdayTimer.current);
      birthdayTimer.current = null;
    }
  }

  function restart() {
    stopBirthdayLoop();
    setProgress(0);
    setResult("idle");
    setMessage("Sigue el eco y encuentra la melodía.");
  }

  return (
    <main className="birthday-page">
      <header className="topbar">
        <a className="wordmark" href="#inicio" aria-label="Inicio">
          <span className="wordmark-mark">✳</span>
          <span>PINK CHICKS</span>
        </a>
        <span className="chapter-label">
          MODELO PC–001 <i /> MÚSICA
        </span>
      </header>

      <section
        className={`machine-shell${result === "won" ? " is-celebrating" : ""}`}
        aria-label="Máquina musical Pink Chicks"
      >
        <div className="machine-hardware" aria-hidden="true">
          <div className="machine-screen">
            <span className="screen-caption">FRECUENCIA / 001</span>
            <span className="screen-wave">〰 〰 〰</span>
            <span className="screen-number">♫</span>
          </div>
          <div className="machine-controls">
            <span className="control-slot" />
            <span className="control-dial">
              <i />
            </span>
            <span className="control-lever">
              <i />
            </span>
          </div>
          <div className="service-stamp">
            FUERA
            <br />
            DE SERVICIO
          </div>
        </div>

        <section className="game" id="inicio" aria-labelledby="page-title">
          <div className="paper-note">
            <span className="paper-tape" />
            <span className="paper-kicker">UNA NOTA PARA TI</span>
            <h1 id="page-title">
              Toca la melodía correcta <em>para tu sorpresa</em>
            </h1>
            <p className="intro">Pista: intro de Pueblo Neón</p>
          </div>

          <div className={`status-panel status-${result}`} aria-live="polite">
            <div className="status-icon" aria-hidden="true">
              {result === "won" ? "✦" : result === "wrong" ? "↺" : "♫"}
            </div>
            <div className="status-copy">
              <span className="status-kicker">
                {result === "won"
                  ? "MELODÍA DESBLOQUEADA"
                  : result === "wrong"
                    ? "EL ECO SE DESVANECIÓ"
                    : "ESCUCHA EL SILENCIO"}
              </span>
              <p>{message}</p>
            </div>
            <span className="progress-count">
              {String(progress).padStart(2, "0")} <i>/</i>{" "}
              {String(song.notes.length).padStart(2, "0")}
            </span>
          </div>

          {result === "won" ? (
            <section
              className="celebration"
              aria-label="Sorpresa de cumpleaños"
            >
              <div className="celebration-stage">
                <figure className="performer performer-drummer">
                  <img src={drummerImage} alt="Tu amigo tocando la batería" />
                </figure>
                <figure className="performer performer-guitarist">
                  <img
                    src={guitaristImage}
                    alt="Tu amigo tocando la guitarra"
                  />
                </figure>
                <div className="gift-box" aria-hidden="true">
                  <div className="gift-lid" />
                  <div className="gift-body">
                    <span>PARA TI</span>
                  </div>
                </div>
              </div>
              <div
                className="birthday-marquee"
                aria-label="Feliz cumpleaños drummy boy, 29 never looked better, love ya"
              >
                <span className="marquee-label">MENSAJE RECIBIDO</span>
                <div className="marquee-window">
                  <div className="marquee-track">
                    <span>
                      Feliz cumpleaños drummy boy, 29 never looked better, love
                      ya!
                    </span>
                    <span aria-hidden="true">
                      Feliz cumpleaños drummy boy, 29 never looked better, love
                      ya!
                    </span>
                  </div>
                </div>
              </div>
              <button
                className="restart-button"
                onClick={restart}
                type="button"
              >
                Tocar de nuevo
              </button>
            </section>
          ) : (
            <>
              <div
                className="score"
                aria-label={`${progress} de ${song.notes.length} notas correctas`}
              >
                {song.notes.map((_, index) => (
                  <span
                    className={`score-note${index < progress ? " is-complete" : ""}${index === progress ? " is-current" : ""}`}
                    key={index}
                  />
                ))}
              </div>

              <section className="instrument" aria-label="Piano mágico">
                <div className="instrument-heading">
                  <span>TECLADO MUSICAL</span>
                  <span className="sound-status">
                    <i /> SONIDO ACTIVADO
                  </span>
                </div>
                <div
                  className="keyboard"
                  onKeyDown={(event) => {
                    if (event.repeat) return;
                    const key = pianoKeys.find(
                      (item) =>
                        item.shortcut.toLowerCase() === event.key.toLowerCase(),
                    );
                    if (key) {
                      event.preventDefault();
                      pressNote(key.midi);
                    }
                  }}
                  role="group"
                  aria-label="Teclas del piano"
                >
                  {whiteKeys.map((key) => (
                    <button
                      autoFocus={key.midi === whiteKeys[0].midi}
                      aria-label={`${key.label}, tecla ${key.shortcut}`}
                      className={`key key-white${activeNote === key.midi ? " is-pressed" : ""}`}
                      key={key.midi}
                      onClick={() => pressNote(key.midi)}
                      type="button"
                    >
                      <span className="key-name">{key.label}</span>
                      <span className="key-shortcut">{key.shortcut}</span>
                    </button>
                  ))}
                  {blackKeys.map((key) => (
                    <button
                      aria-label={`${key.name}, tecla ${key.shortcut}`}
                      className={`key key-black${activeNote === key.midi ? " is-pressed" : ""}`}
                      key={key.midi}
                      onClick={() => pressNote(key.midi)}
                      style={{
                        left: `${((key.after + 1) / whiteKeys.length) * 100}%`,
                      }}
                      type="button"
                    >
                      <span className="black-shortcut">{key.shortcut}</span>
                    </button>
                  ))}
                </div>
                <div className="instrument-footer">
                  <span>
                    NATURALES <b>A–Ñ</b> <i>·</i> SOSTENIDOS <b>W</b> <b>E</b>{" "}
                    <b>T</b> <b>Y</b> <b>U</b> <b>O</b> <b>P</b>
                  </span>
                  <span>
                    17 NOTAS <i>·</i> DO4 A MI5
                  </span>
                </div>
              </section>
            </>
          )}
        </section>

        <div className="machine-plaque" aria-hidden="true">
          <span>PC-001</span>
          <span>GRACIAS POR LLAMAR</span>
          <span>✳</span>
        </div>
      </section>

      <footer className="page-footer">
        <span>UN MENSAJE DESDE EL OTRO LADO</span>
        <span className="footer-star">✳</span>
        <span>SOLO PARA TI</span>
      </footer>
    </main>
  );
}

export default App;
