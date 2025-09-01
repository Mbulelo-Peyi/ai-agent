import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import { CONFIG } from "../config.js";

// Run SQL query
export async function querySQLite(dbFile, sql) {
  const db = await open({
    filename: path.join(CONFIG.PATHS.SQLITE, dbFile),
    driver: sqlite3.Database,
  });

  try {
    const rows = await db.all(sql);
    return JSON.stringify(rows, null, 2);
  } catch (err) {
    return `SQLite Error: ${err.message}`;
  } finally {
    await db.close();
  }
}

// Discover schema dynamically
export async function getSQLiteSchema(dbFile) {
  const db = await open({
    filename: path.join(CONFIG.PATHS.SQLITE, dbFile),
    driver: sqlite3.Database,
  });

  try {
    const tables = await db.all("SELECT name FROM sqlite_master WHERE type='table';");
    let schema = "";
    for (const { name } of tables) {
      const cols = await db.all(`PRAGMA table_info(${name});`);
      const colDefs = cols.map(c => `${c.name} (${c.type})`).join(", ");
      schema += `- ${name}(${colDefs})\n`;
    }
    return schema || "No tables found.";
  } catch (err) {
    return `Schema Error: ${err.message}`;
  } finally {
    await db.close();
  }
}

// --- Conversation memory functions ---
const CHAT_DB = "chat_memory.db";

export async function initChatHistory() {
  const db = await open({
    filename: path.join(CONFIG.PATHS.SQLITE, CHAT_DB),
    driver: sqlite3.Database,
  });
  try {
    await db.exec(`
      CREATE TABLE IF NOT EXISTS chat_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role TEXT,
        message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } finally {
    await db.close();
  }
}

export async function addChatMessage(role, message) {
  const db = await open({
    filename: path.join(CONFIG.PATHS.SQLITE, CHAT_DB),
    driver: sqlite3.Database,
  });
  try {
    await db.run("INSERT INTO chat_history (role, message) VALUES (?, ?)", role, message);
  } finally {
    await db.close();
  }
}

export async function getChatHistory(limit = 10) {
  const db = await open({
    filename: path.join(CONFIG.PATHS.SQLITE, CHAT_DB),
    driver: sqlite3.Database,
  });
  try {
    const rows = await db.all(
      `SELECT role, message FROM chat_history ORDER BY id DESC LIMIT ?`,
      limit
    );
    // return in chronological order
    return rows.reverse().map(r => `${r.role}: ${r.message}`).join("\n");
  } finally {
    await db.close();
  }
}
