const summarizeBtn = document.getElementById("summarizeBtn");
const inputText = document.getElementById("inputText");
const summaryDiv = document.getElementById("summary");
const summaryType = document.getElementById("summaryType");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");

let audio = null;
let audioUrl = null;

// 🧠 Step 1: Summarize the text
summarizeBtn.addEventListener("click", async () => {
  const text = inputText.value.trim();
  const type = summaryType.value;

  if (!text) {
    alert("Please enter some text to summarize.");
    return;
  }

  summaryDiv.innerText = "⏳ Summarizing...";
  disableAudioControls(true);

  try {
    const res = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, type }),
    });

    const data = await res.json();
    if (data.summary) {
      summaryDiv.innerText = data.summary;
      disableAudioControls(false);
    } else {
      summaryDiv.innerText = "❌ Failed to summarize.";
    }
  } catch (err) {
    summaryDiv.innerText = "⚠️ Error: " + err.message;
  }
});

// 🔊 Step 2: Convert summary to speech and control playback
playBtn.addEventListener("click", async () => {
  const summary = summaryDiv.innerText;
  if (!summary || summary.startsWith("⏳") || summary.startsWith("⚠️") || summary.startsWith("❌")) {
    alert("Please generate a valid summary first.");
    return;
  }

  // Resume if paused
  if (audio && audio.paused && audioUrl) {
    audio.play();
    updateButtons("playing");
    return;
  }

  // Generate new audio
  playBtn.disabled = true;
  playBtn.innerText = "⏳ Generating...";

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: summary }),
    });

    const blob = await res.blob();
    audioUrl = URL.createObjectURL(blob);
    audio = new Audio(audioUrl);
    audio.play();
    updateButtons("playing");

    audio.onended = () => updateButtons("stopped");
  } catch (err) {
    alert("TTS failed: " + err.message);
    updateButtons("stopped");
  } finally {
    playBtn.innerText = "▶️ Play";
  }
});

pauseBtn.addEventListener("click", () => {
  if (audio && !audio.paused) {
    audio.pause();
    updateButtons("paused");
  }
});

stopBtn.addEventListener("click", () => {
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
    updateButtons("stopped");
  }
});

function updateButtons(state) {
  if (state === "playing") {
    playBtn.disabled = true;
    pauseBtn.disabled = false;
    stopBtn.disabled = false;
  } else if (state === "paused") {
    playBtn.disabled = false;
    pauseBtn.disabled = true;
    stopBtn.disabled = false;
  } else if (state === "stopped") {
    playBtn.disabled = false;
    pauseBtn.disabled = true;
    stopBtn.disabled = true;
  }
}

function disableAudioControls(disabled) {
  playBtn.disabled = disabled;
  pauseBtn.disabled = true;
  stopBtn.disabled = true;
}
