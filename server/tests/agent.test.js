import fs from "fs";
jest.mock("fs");

// Mock SQLite tools
jest.mock("../tools/sqlite.js", () => ({
  querySQLite: jest.fn(),
  getSQLiteSchema: jest.fn(),
  initChatHistory: jest.fn().mockResolvedValue(),
  addChatMessage: jest.fn().mockResolvedValue(),
  getChatHistory: jest.fn().mockResolvedValue(""),
}));

import { runAgent } from "../agent.js";
import {
  querySQLite,
  getSQLiteSchema,
  initChatHistory,
} from "../tools/sqlite.js";

// Mock document search
jest.mock("../tools/docs.js", () => ({
  searchDocs: jest.fn(),
}));
import { searchDocs } from "../tools/docs.js";

// Mock Bash commands
jest.mock("../tools/bash.js", () => ({
  runBashCommand: jest.fn(),
}));
import { runBashCommand } from "../tools/bash.js";

// Mock OpenAI client with SQLite flow
jest.mock("openai", () => {
  return jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn(async (opts) => {
          const msg = opts.messages[0].content;
          if (msg.includes("Which DB is most relevant?")) return { choices: [{ message: { content: "test.db" } }] };
          if (msg.includes("Write a valid SQLite SQL query")) return { choices: [{ message: { content: "SELECT * FROM users;" } }] };
          return { choices: [{ message: { content: "mocked answer" } }] };
        }),
      },
    },
  }));
});

describe("runAgent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fs.existsSync.mockReturnValue(true);
    fs.readdirSync.mockReturnValue(["test.db"]);
  });

  test("initializes chat memory only once", async () => {
    await runAgent("Hello");
    expect(initChatHistory).toHaveBeenCalledTimes(1);

    await runAgent("Hello again");
    expect(initChatHistory).toHaveBeenCalledTimes(1);
  });

  test("handles SQLite queries", async () => {
    getSQLiteSchema.mockResolvedValue("CREATE TABLE users(id INTEGER);");
    querySQLite.mockResolvedValue("mock query result");

    const result = await runAgent("Query the database for users");

    expect(getSQLiteSchema).toHaveBeenCalledWith("test.db");
    expect(querySQLite).toHaveBeenCalled();
    const [dbPath, sqlQuery] = querySQLite.mock.calls[0];

    expect(["test.db", "./test.db"]).toContain(dbPath);
    expect(sqlQuery).toBe("SELECT * FROM users;");
    expect(result).toBe("mock query result");
  });

  test("handles document search", async () => {
    searchDocs.mockResolvedValue("mock document result");
    const result = await runAgent("Find policy in document");
    expect(searchDocs).toHaveBeenCalledWith("Find policy in document");
    expect(result).toBe("mock document result");
  });

  test("handles bash commands without approval", async () => {
    const result = await runAgent("fetch data with curl");
    expect(result).toMatch(/Proposed bash command/);
  });

  test("handles bash commands with approval", async () => {
    runBashCommand.mockResolvedValue("bash output");
    const result = await runAgent("fetch data with curl", true);
    expect(runBashCommand).toHaveBeenCalled();
    expect(result).toMatch(/bash output/);
  });

  test("falls back to model response if no tool matches", async () => {
    const result = await runAgent("Tell me a joke");
    expect(result).toBe("mocked answer");
  });

  test("returns error for invalid input", async () => {
    const result = await runAgent(null);
    expect(result).toBe("Invalid question.");
  });
});
