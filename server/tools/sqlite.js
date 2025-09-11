import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import { CONFIG } from "../config.js";

// --- Helper to open a database ---
async function openDB(dbFile) {
  return open({
    filename: path.join(CONFIG.PATHS.SQLITE, dbFile),
    driver: sqlite3.Database,
  });
}

// --- Run SQL query safely with parameters ---
export async function querySQLite(dbFile, sql, params = []) {
  const db = await openDB(dbFile);
  try {
    if (!Array.isArray(params)) {
      throw new Error("Params must be an array");
    }
    const rows = await db.all(sql, params);
    return JSON.stringify(rows, null, 2);
  } catch (err) {
    return `SQLite Error: ${err.message}`;
  } finally {
    await db.close();
  }
}

// --- Discover schema dynamically ---
export async function getSQLiteSchema(dbFile) {
  const db = await openDB(dbFile);
  try {
    const tables = await db.all("SELECT name FROM sqlite_master WHERE type='table';");
    if (!tables.length) return "No tables found.";

    let schema = "";

    // Allow only table names consisting of letters, numbers, and underscores
    const validNameRegex = /^[a-zA-Z0-9_]+$/;

    for (const { name } of tables) {
      if (!validNameRegex.test(name)) {
        // Skip unsafe table names
        schema += `- ${name} (unsafe table name, skipped)\n`;
        continue;
      }

      // Safe to interpolate because we validated the name
      const cols = await db.all(`PRAGMA table_info(${name});`);
      const colDefs = cols.map(c => `${c.name} (${c.type})`).join(", ");
      schema += `- ${name}(${colDefs})\n`;
    }

    return schema;
  } catch (err) {
    return `Schema Error: ${err.message}`;
  } finally {
    await db.close();
  }
}


// --- Conversation memory functions ---
const CHAT_DB = "chat_memory.db";

// Initialize chat history table
export async function initChatHistory() {
  const db = await openDB(CHAT_DB);
  try {
    await db.exec(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } finally {
    await db.close();
  }
}

// Add a chat message safely
export async function addChatMessage(role, message) {
  if (typeof role !== "string" || typeof message !== "string") {
    throw new Error("Role and message must be strings");
  }

  const db = await openDB(CHAT_DB);
  try {
    await db.run(
      "INSERT INTO chat_history (role, message) VALUES (?, ?)",
      [role, message]
    );
  } finally {
    await db.close();
  }
}

// Get last N chat messages safely
export async function getChatHistory(limit = 10) {
  if (!Number.isInteger(limit) || limit <= 0) limit = 10;

  const db = await openDB(CHAT_DB);
  try {
    const rows = await db.all(
      "SELECT role, message FROM chat_history ORDER BY id DESC LIMIT ?",
      [limit]
    );
    // return in chronological order
    return rows.reverse().map(r => `${r.role}: ${r.message}`).join("\n");
  } finally {
    await db.close();
  }
}
