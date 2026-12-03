import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// 1. Keep-Alive / Health Check Route (UptimeRobot aur Browser check ke liye)
app.get("/", (req, res) => {
  res.status(200).json({ status: "online", message: "BEAST CHAT Backend 24/7 Live hai!" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model } = req.body;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://beastchat.local",
        "X-Title": "BEAST CHAT"
      },
      body: JSON.stringify({
        model: model || "openrouter/free",
        messages: messages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter Error:", data);
      return res.status(response.status).json({ error: data.error?.message || "OpenRouter se error aaya" });
    }

    const reply = data?.choices?.[0]?.message?.content?.trim();
    res.json({ reply });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ error: "Backend server par error aaya hai" });
  }
});

// 2. Crash Protection: Kisi chhote error se server band nahi hoga
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection (Server safe hai):", err);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception (Server safe hai):", err);
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`BEAST CHAT Backend chal raha hai port ${PORT} par`);
});

// 3. Connection Timeout Fix (Lambi AI responses ke beech connection nahi tutega)
server.keepAliveTimeout = 120000; // 2 minutes
server.headersTimeout = 125000;