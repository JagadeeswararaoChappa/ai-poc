require("dotenv").config();
const express = require("express");
const OpenAI = require("openai");

const router = express.Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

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

  if (!text) return res.status(400).json({ error: "Text is required" });

  // 🧠 Custom instruction based on summary type
  let instruction = "Summarize this document:";
  if (type === "brief") instruction = "Give a short 1–2 sentence summary:";
  if (type === "detailed") instruction = "Write a detailed paragraph summary:";
  if (type === "bullets") instruction = "Summarize in bullet points:";
  if (type === "simple") instruction = "Summarize in simple, easy-to-understand language:";

  try {
    const result = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: `${instruction}\n\n${text}` }],
    });

    const summary = result.choices[0].message.content;
    res.json({ summary });
  } catch (err) {
    console.error("❌ OpenAI error:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
