import fs from "fs";
import path from "path";
import { CONFIG } from "./config.js";
import { querySQLite, getSQLiteSchema, initChatHistory, addChatMessage, getChatHistory } from "./tools/sqlite.js";
import { searchDocs } from "./tools/docs.js";
import { runBashCommand } from "./tools/bash.js";
import OpenAI from "openai";

// Hugging Face client via OpenAI interface
const client = new OpenAI({
  baseURL: process.env.HF_API_URL,
  apiKey: process.env.HF_API_KEY,
});

// --- Ask model (plain text, includes conversation memory) ---
async function askModel(prompt) {
  try {
    const history = await getChatHistory(10);
    const finalPrompt = history ? `${history}\nUser: ${prompt}` : `User: ${prompt}`;

    const res = await client.chat.completions.create({
      model: CONFIG.MODEL,
      messages: [{ role: "user", content: finalPrompt }],
      max_tokens: CONFIG.AGENT.MAX_TOKENS,
      temperature: CONFIG.AGENT.TEMPERATURE,
    });

    const text = res?.choices?.[0]?.message?.content;
    if (!text) return "LLM Error: No response received.";

    await addChatMessage("user", prompt);
    await addChatMessage("assistant", text.trim());

    return text.trim();
  } catch (err) {
    console.error("LLM Error:", err.message || err);
    return "Error: Unable to process request via LLM.";
  }
}

// --- SQLite handler ---
async function handleSQLite(question) {
  const sqliteDir = CONFIG.PATHS.SQLITE;
  if (!fs.existsSync(sqliteDir)) return "SQLite folder not found.";

  const sqliteFiles = fs.readdirSync(sqliteDir).filter(f => f.endsWith(".db"));
  if (!sqliteFiles.length) return "No SQLite databases found.";

  const schemas = {};
  let summary = "";

  for (const dbFile of sqliteFiles) {
    const schema = await getSQLiteSchema(dbFile);
    schemas[dbFile] = schema;
    summary += `DB: ${dbFile}\n${schema}\n\n`;
  }

  const dbPrompt = `
User asked: "${question}"
Available SQLite DBs & schemas:
${summary}
Which DB is most relevant? Only return the DB filename.
`;
  const selectedDbRaw = await askModel(dbPrompt);
  const selectedDb = (selectedDbRaw.match(/\S+\.db/) || [])[0];
  if (!selectedDb || !schemas[selectedDb]) return "Could not determine relevant SQLite DB.";

  const sqlPrompt = `
User asked: "${question}"
Schema for ${selectedDb}:
${schemas[selectedDb]}
Write a valid SQLite SQL query. Only return the SQL.
`;
  const sql = await askModel(sqlPrompt);

  try {
    return await querySQLite(selectedDb, sql);
  } catch (err) {
    return `SQL execution failed: ${err.message}\nGenerated SQL: ${sql}`;
  }
}

// --- Document handler ---
async function handleDocs(question) {
  try {
    return await searchDocs(question);
  } catch (err) {
    return `Document search failed: ${err.message || err}`;
  }
}

// --- Bash handler ---
async function handleBash(question, approveCommand = false) {
  const cmdPrompt = `User asked: "${question}". Suggest a safe bash command. Only return the command.`;
  const command = await askModel(cmdPrompt);

  if (!command) return "No bash command generated.";
  if (!approveCommand) return `Proposed bash command: ${command}`;

  try {
    const output = await runBashCommand(command);
    return `Bash Command: ${command}\nOutput:\n${output}`;
  } catch (err) {
    return `Bash Error: ${err.message || err}`;
  }
}

// --- Main Agent Function ---
let memoryInitialized = false;
export async function runAgent(question, approveCommand = false) {
  // Initialize chat memory once
  if (!memoryInitialized) {
    await initChatHistory();
    memoryInitialized = true;
  }

  if (!question || typeof question !== "string") return "Invalid question.";

  const lower = question.toLowerCase();
  const results = [];

  if (lower.includes("database") || lower.includes("sql")) results.push(await handleSQLite(question));
  if (lower.includes("document") || lower.includes("policy")) results.push(await handleDocs(question));
  if (lower.includes("fetch") || lower.includes("curl")) results.push(await handleBash(question, approveCommand));

  // Fallback to LLM
  if (!results.length) {
    const fallback = await askModel(`You are a helpful AI agent. User asked: "${question}". Respond in plain text.`);
    results.push(fallback);
  }

  return results.join("\n\n---\n\n");
}
