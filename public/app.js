const summarizeBtn = document.getElementById("summarizeBtn");
const speakBtn = document.getElementById("speakBtn");
const inputText = document.getElementById("inputText");
const summaryDiv = document.getElementById("summary");
const summaryType = document.getElementById("summaryType"); // 🆕 new dropdown

// 🧠 Step 1: Summarize the text
summarizeBtn.addEventListener("click", async () => {
  const text = inputText.value.trim();
  const type = summaryType.value; // 🆕 read selected summary type

  if (!text) {
    alert("Please enter some text to summarize.");
    return;
  }

  summaryDiv.innerText = "⏳ Summarizing...";
  speakBtn.disabled = true;

  try {
    const res = await fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, type }), // 🆕 send type to backend
    });

    const data = await res.json();
    if (data.summary) {
      summaryDiv.innerText = data.summary;
      speakBtn.disabled = false;
    } else {
      summaryDiv.innerText = "❌ Failed to summarize.";
    }
  } catch (err) {
    summaryDiv.innerText = "⚠️ Error: " + err.message;
  }
});

// 🔊 Step 2: Convert summary to speech
speakBtn.addEventListener("click", async () => {
  const summary = summaryDiv.innerText;
  if (!summary) return;

  speakBtn.disabled = true;
  speakBtn.innerText = "🔊 Speaking...";

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: summary }),
    });

    const blob = await res.blob();
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.play();

    audio.onended = () => {
      speakBtn.disabled = false;
      speakBtn.innerText = "🔊 Speak Summary";
    };
  } catch (err) {
    alert("TTS failed: " + err.message);
    speakBtn.disabled = false;
    speakBtn.innerText = "🔊 Speak Summary";
  }
});
