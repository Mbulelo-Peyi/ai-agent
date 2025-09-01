import { runBashCommand } from "../tools/bash.js";
import { exec } from "child_process";

jest.mock("child_process", () => ({
  exec: jest.fn(),
}));

describe("runBashCommand", () => {
  let mockReadline;

  beforeEach(() => {
    mockReadline = { question: jest.fn(), close: jest.fn() };
    jest.spyOn(require("readline"), "createInterface").mockReturnValue(mockReadline);
    exec.mockReset();
  });

  it("rejects if command is invalid", async () => {
    await expect(runBashCommand(null)).rejects.toThrow("Invalid command");
    await expect(runBashCommand(123)).rejects.toThrow("Invalid command");
  });

  it("resolves with stdout when user approves", async () => {
    const command = "echo test";
    mockReadline.question.mockImplementation((q, cb) => cb("y"));
    exec.mockImplementation((cmd, opts, cb) => cb(null, "stdout", ""));

    const res = await runBashCommand(command);
    expect(res).toBe("stdout");
  });

  it("resolves with decline message when user rejects", async () => {
    const command = "echo test";
    mockReadline.question.mockImplementation((q, cb) => cb("n"));

    const res = await runBashCommand(command);
    expect(res).toBe("Command not executed (user declined).");
  });

  it("rejects if exec returns an error", async () => {
    const command = "badcommand";
    mockReadline.question.mockImplementation((q, cb) => cb("y"));
    exec.mockImplementation((cmd, opts, cb) => cb(new Error("fail"), "", ""));

    await expect(runBashCommand(command)).rejects.toThrow("fail");
  });
});