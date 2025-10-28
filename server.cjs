require("dotenv").config();
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Routes
const ttsRoute = require("./routes/tts.cjs");
const summarizeRoute = require("./routes/summarize.cjs");

dotenv.config();
const app = express();

app.use(cors({ origin: "*", methods: ["GET", "POST"], allowedHeaders: ["Content-Type"] }));

 app.use(express.json());
//app.use(express.json({ limit: "5mb" })); 
//app.use(express.urlencoded({ limit: "5mb", extended: true }));
// Serve static files from public folder
app.use(express.static(path.join(__dirname, "public")));

// Register APIs
app.use("/api", ttsRoute);
app.use("/api", summarizeRoute);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
