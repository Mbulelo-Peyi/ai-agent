import { exec } from "child_process";
import readline from "readline";

// Function to run bash commands safely
export function runBashCommand(command) {
  return new Promise((resolve, reject) => {
    if (!command || typeof command !== "string") {
      return reject(new Error("Invalid command"));
    }

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    rl.question(`Execute this command? "${command}" (y/N): `, (answer) => {
      rl.close();

      if (answer.toLowerCase() !== "y") {
        return resolve("Command not executed (user declined).");
      }

      exec(command, { maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
        if (err) return reject(err);
        resolve(stdout || stderr || "Command executed successfully.");
      });
    });
  });
}
