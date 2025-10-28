const gTTS = require("node-gtts")("en");
const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

router.post("/tts", (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: "Text is required" });

  const tempFile = path.join(__dirname, "temp.mp3");
  gTTS.save(tempFile, text, () => {
    res.sendFile(tempFile, err => {
      if (err) console.error(err);
      fs.unlink(tempFile, () => {}); // clean up
    });
  });
});

module.exports = router;



// require("dotenv").config();
// const express = require("express");
// const OpenAI = require("openai");

// const router = express.Router();

// // ✅ Initialize OpenAI with your API key
// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// // ✅ POST /api/tts  →  Converts text to speech
// router.post("/tts", async (req, res) => {
//   try {
//     const { text } = req.body;

//     if (!text || !text.trim()) {
//       return res.status(400).json({ error: "Text is required for TTS" });
//     }

//     // 🧠 Create speech using OpenAI
//     const response = await openai.audio.speech.create({
//       model: "gpt-4o-mini-tts",
//       voice: "alloy", // You can try: "verse", "nova", "sage" for variation
//       input: text.trim(),
//     });

//     // 🎵 Convert to playable MP3 buffer
//     const audioBuffer = Buffer.from(await response.arrayBuffer());

//     // 🧾 Set proper headers for browser playback
//     res.setHeader("Content-Type", "audio/mpeg");
//     res.setHeader("Content-Disposition", 'inline; filename="speech.mp3"');

//     res.send(audioBuffer);
//   } catch (err) {
//     console.error("❌ TTS Error:", err);
//     res.status(500).json({ error: "Failed to generate speech: " + err.message });
//   }
// });

// module.exports = router;
