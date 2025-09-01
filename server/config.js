import dotenv from "dotenv";
dotenv.config();

export const CONFIG = {
  MODEL: process.env.MODEL,
  AGENT: {
    MAX_TOKENS: parseInt(process.env.AGENT_MAX_TOKENS || "1000"),
    TEMPERATURE: parseFloat(process.env.AGENT_TEMPERATURE || "0.7"),
  },
  PATHS: {
    SQLITE: process.env.SQLITE_PATH || "data/sqlite",
    DOCS: process.env.DOCS_PATH || "data/documents",
  },
  PORT: process.env.PORT || 3000,
  HF_API_KEY: process.env.HF_API_KEY,
};
