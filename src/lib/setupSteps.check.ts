/**
 * Self-check for the sign-in commands in Analytics → Sources (issue 170). Run: `node src/lib/setupSteps.check.ts`.
 */
import { CONNECT_STEPS, SIGN_IN_COMMANDS } from "./setupSteps.ts";

const failures: string[] = [];
const assert = (ok: unknown, msg: string) => void (ok || failures.push(msg));

for (const [source, steps] of Object.entries(CONNECT_STEPS)) {
  const cmd = SIGN_IN_COMMANDS[source as keyof typeof SIGN_IN_COMMANDS];
  assert(cmd, `${source} has a sign-in command`);
  // The steps point at the command under them, so it is never spelled two ways.
  const signIn = steps.find((s) => s.includes("the command below"));
  assert(signIn, `${source}'s steps point at the command`);
  assert(cmd && !signIn?.includes(cmd.command), `${source}'s sign-in step does not repeat the command`);
  // One line to paste: no prompt sign, no line break, no leading or trailing space.
  assert(cmd && /^[a-z][\w-]*( [\w-]+)*$/.test(cmd.command), `${source}'s command is one plain line`);
  assert(cmd?.after.endsWith("."), `${source}'s follow-up is a sentence`);
}
// Claude Code's own subcommand, not the old "/login" typed inside a session.
assert(SIGN_IN_COMMANDS.claude.command === "claude auth login", "Claude uses claude auth login");

if (failures.length) throw new Error(`setupSteps checks failed:\n${failures.join("\n")}`);
console.log("setupSteps checks passed");
