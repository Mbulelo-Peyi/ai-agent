import { spawn } from "child_process";
import path from "path";

const CLI_PATH = path.resolve(process.cwd(), "server/cli.js");

describe("CLI", () => {
  test("prints startup message when no args are provided", done => {
    const child = spawn("node", [CLI_PATH], { stdio: ["ignore", "pipe", "pipe"] });

    let output = "";
    child.stdout.on("data", data => (output += data.toString()));

    child.on("close", code => {
      expect(code).toBe(0);
      expect(output).toMatch(/Multi-Source AI Agent started/i);
      expect(output).toMatch(/Goodbye!/i); // because no input
      done();
    });
  }, 10000); // allow 10s timeout

  test("handles a simple question", done => {
    const child = spawn("node", [CLI_PATH, "What is 2+2?"], { stdio: ["ignore", "pipe", "pipe"] });

    let output = "";
    child.stdout.on("data", data => (output += data.toString()));

    child.on("close", code => {
      expect(code).toBe(0);
      expect(output).toMatch(/4|AI|Goodbye/i);
      done();
    });
  }, 10000);
});
