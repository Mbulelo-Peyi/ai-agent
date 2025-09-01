import fs from "fs";
import path from "path";
import { searchDocs } from "../tools/docs.js";
import { CONFIG } from "../config.js";

jest.mock("fs");

describe("searchDocs", () => {
  const mockFiles = ["file1.txt", "file2.txt"];
  const mockContents = {
    "file1.txt": "Hello world",
    "file2.txt": "Another document",
  };

  beforeEach(() => {
    fs.readdirSync.mockReturnValue(mockFiles);
    fs.readFileSync.mockImplementation((filePath) => {
      const file = path.basename(filePath);
      return mockContents[file] || "";
    });
  });

  it("returns matching content for a query", async () => {
    const res = await searchDocs("hello");
    expect(res).toContain("file1.txt");
    expect(res).toContain("Hello world");
  });

  it("returns default message when no match", async () => {
    const res = await searchDocs("nomatch");
    expect(res).toBe("No documents matched your query.");
  });

  it("returns default message when folder is empty", async () => {
    fs.readdirSync.mockReturnValue([]);
    const res = await searchDocs("hello");
    expect(res).toBe("No documents matched your query.");
  });
});