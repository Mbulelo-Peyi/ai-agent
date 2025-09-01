import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { runAgent } from "./agent.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// AI query endpoint
app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ error: "No question provided" });

    const answer = await runAgent(question);
    res.json({ answer });
  } catch (err) {
    console.error("Error in /api/ask:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// CLI fallback
if (process.argv.includes("--cli")) {
  const readline = await import("readline");
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const prompt = () => rl.question("Ask AI > ", async (q) => {
    if (q.toLowerCase() === "exit") return rl.close();
    const ans = await runAgent(q);
    console.log(ans);
    prompt();
  });

  prompt();
} else {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
