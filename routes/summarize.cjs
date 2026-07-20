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
    // const result = await openai.chat.completions.create({
    //   model: "gpt-4o-mini",
    //   messages: [{ role: "user", content: `${instruction}\n\n${text}` }],
    // });

    // const summary = result.choices[0].message.content;
    res.json({ summary  : `Artificial intelligence has become one of the most transformative forces in modern technology. From self-driving cars to medical diagnostics, AI applications are reshaping how industries function. In healthcare, algorithms can now detect cancerous growths from medical scans with accuracy comparable to trained specialists. Hospitals are using predictive analytics to anticipate patient admissions, optimize staffing, and reduce waiting times. As a result, the integration of AI has improved both efficiency and patient outcomes, setting a new benchmark for data-driven medicine.
The financial sector is undergoing a similar revolution. AI-powered systems are used to detect fraudulent transactions in real time, saving billions of dollars annually. Algorithmic trading models evaluate vast market datasets to identify micro trends that human analysts might miss. Risk management has also become more dynamic, as AI tools adapt rapidly to economic fluctuations. However, this automation raises regulatory and ethical questions regarding transparency and accountability in decision-making.` });
  } catch (err) {
    console.error("❌ OpenAI error:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;



// import express from "express";
// import fetch from "node-fetch";

// const app = express();
// app.use(express.json());

// app.post("/summarize", async (req, res) => {
//   const { text } = req.body;

//   const response = await fetch("http://localhost:11434/api/generate", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       model: "phi3:mini",
//       prompt: `Summarize the following:\n\n${text}`,
//       stream: false
//     })
//   });

//   const data = await response.json();
//   res.json({ summary: data.response });
// });

// app.listen(3000, () => console.log("Summarizer running on port 3000"));
