require("dotenv").config();
const express = require("express");
const axios = require("axios");

const router = express.Router();

function ensureTextSafe(input, maxChars = 15000) {
  if (!input) return { ok: false, msg: "Text is empty" };
  const txt = String(input).trim();
  if (!txt) return { ok: false, msg: "Text is empty or whitespace" };
  if (txt.length > maxChars) {
    return {
      ok: false,
      msg: `Text too long (${txt.length} chars). Max allowed is ${maxChars}.`,
    };
  }
  return { ok: true, text: txt };
}

router.post("/summarize", async (req, res) => {
  const { text, type } = req.body;

  const check = ensureTextSafe(text);
  if (!check.ok) return res.status(400).json({ error: check.msg });

  // 🧭 Summary style instructions
  let instruction = "Summarize this document:";
  if (type === "brief") instruction = "Give a short 1–2 sentence summary:";
  if (type === "detailed") instruction = "Write a detailed paragraph summary:";
  if (type === "bullets") instruction = "Summarize in bullet points:";
  if (type === "simple")
    instruction = "Summarize in simple, easy-to-understand language:";

  try {
    // 🦙 Call Ollama locally
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3:8b-instruct-q4_0", // You can change model if needed
      prompt: `${instruction}\n\n${check.text}`,
      stream: false,
    });

    const summary = response.data.response || "No summary generated.";
    res.json({ summary });
  } catch (err) {
    console.error("❌ Ollama error:", err.message);
    res.status(500).json({
      error:
        "Failed to connect to Ollama. Make sure Ollama is running and model is pulled.",
    });
  }
});

module.exports = router;
