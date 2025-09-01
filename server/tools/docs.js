import fs from "fs";
import path from "path";
import { CONFIG } from "../config.js";

export async function searchDocs(query) {
  const files = fs.readdirSync(CONFIG.PATHS.DOCS).filter(f => f.endsWith(".txt"));
  let results = "";

  for (const file of files) {
    const content = fs.readFileSync(path.join(CONFIG.PATHS.DOCS, file), "utf-8");
    if (content.toLowerCase().includes(query.toLowerCase())) {
      results += `Found in ${file}:\n${content}\n\n`;
    }
  }

  return results || "No documents matched your query.";
}
