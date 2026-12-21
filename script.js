const scene = document.querySelector("#scene");
const artwork = document.querySelector("#artwork");
const rideButton = document.querySelector("#rideButton");
const rideLabel = document.querySelector("#rideLabel");
const soundButton = document.querySelector("#soundButton");
const soundLabel = document.querySelector("#soundLabel");

let isRiding = false;
let audioContext = null;
let rumbleTimer = null;

function setRiding(next) {
  isRiding = next;
  scene.classList.toggle("is-riding", isRiding);
  rideLabel.textContent = isRiding ? "Slow down" : "Start the ride";
  rideButton.setAttribute("aria-pressed", String(isRiding));

  if (isRiding && soundButton.getAttribute("aria-pressed") === "true") {
    startRumble();
  } else {
    stopRumble();
  }
}

function startRumble() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (rumbleTimer) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = 55;
  gain.gain.value = 0.018;
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();

  rumbleTimer = {
    oscillator,
    gain,
  };
}

function stopRumble() {
  if (!rumbleTimer) return;
  rumbleTimer.oscillator.stop();
  rumbleTimer.oscillator.disconnect();
  rumbleTimer.gain.disconnect();
  rumbleTimer = null;
}

rideButton.addEventListener("click", () => setRiding(!isRiding));

soundButton.addEventListener("click", async () => {
  const turningOn = soundButton.getAttribute("aria-pressed") !== "true";
  soundButton.setAttribute("aria-pressed", String(turningOn));
  soundLabel.textContent = turningOn ? "Sound on" : "Sound off";
  soundButton.setAttribute("aria-label", turningOn ? "Turn sound off" : "Turn sound on");

  if (turningOn) {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === "suspended") await audioContext.resume();
    if (isRiding) startRumble();
  } else {
    stopRumble();
  }
});

window.addEventListener("pointermove", (event) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = event.clientX / window.innerWidth - 0.5;
  const y = event.clientY / window.innerHeight - 0.5;
  artwork.style.transform = `translate(${x * -8}px, ${y * -5}px)`;
});