require("dotenv").config();
const express = require("express");
const OpenAI = require("openai");

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/summarize", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const result = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "user", content: `Summarize this document:\n\n${text}` },
      ],
    });

    const summary = result.choices[0].message.content;
    res.json({ summary });
  } catch (err) {
    console.error("❌ OpenAI summarize error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
