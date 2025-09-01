import readline from "readline";
import { runAgent } from "./agent.js";
import { runBashCommand } from "./tools/bash.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "Ask me anything > ",
});

console.log("Multi-Source AI Agent started. Type 'exit' to quit.");
rl.prompt();

let pendingBash = null;

rl.on("line", async (line) => {
  const input = line.trim();
  if (!input) return rl.prompt();

  if (input.toLowerCase() === "exit") {
    rl.close();
    return;
  }

  try {
    if (pendingBash) {
      if (input.toLowerCase() === "yes") {
        const { command } = pendingBash;
        const output = await runBashCommand(command);
        console.log(`\nBash output:\n${output}\n`);
      } else {
        console.log("Bash command cancelled.");
      }
      pendingBash = null;
      rl.prompt();
      return;
    }

    const answer = await runAgent(input);

    const bashMatch = answer.match(/^Proposed bash command: (.+)$/m);
    if (bashMatch) {
      const commandStr = bashMatch[1].trim();
      pendingBash = { command: commandStr };
      console.log(`${answer}\nType 'yes' to approve or 'no' to cancel.`);
    } else {
      console.log(`\n${answer}\n`);
    }
  } catch (err) {
    console.error("Error:", err.message || err);
  }

  rl.prompt();
});

rl.on("close", () => {
  console.log("Goodbye!");
  process.exit(0);
});
