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
  let instruction = "Summarize the following document clearly and concisely:";
  if (type === "brief") instruction = "Provide a short 1–2 sentence summary:";
  if (type === "detailed") instruction = "Write a detailed paragraph summary:";
  if (type === "bullets") instruction = "Summarize into clear bullet points:";
  if (type === "simple") instruction = "Summarize in simple, easy language:";

  try {
    // 🧠 Call Ollama locally with Phi-3 Mini model
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "phi3:mini",  // ✅ Using Phi-3 Mini
      prompt: `${instruction}\n\n${check.text}`,
      stream: false,
    });

    const summary = response.data.response || "No summary generated.";
    res.json({ summary });
  } catch (err) {
    console.error("❌ Ollama error:", err.message);
    res.status(500).json({
      error:
        "Failed to connect to Ollama. Make sure Ollama is running and the 'phi3:mini' model is pulled.",
    });
  }
});

module.exports = router;



// import express from "express";
// import fetch from "node-fetch";
//  
// const app = express();
// app.use(express.json());
//  
// app.post("/summarize", async (req, res) => {
//   const { text } = req.body;
//  
//   const response = await fetch("http://localhost:11434/api/generate", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       model: "phi3:mini",
//       prompt: `Summarize the following:\n\n${text}`,
//       stream: false
//     })
//   });
//  
//   const data = await response.json();
//   res.json({ summary: data.response });
// });
//  
// app.listen(3000, () => console.log("Summarizer running on port 3000"));