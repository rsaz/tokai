import { createCopy } from "../../lib/fixPrompts";
import { type ProviderSource, SIGN_IN_COMMANDS } from "../../lib/setupSteps";
import "../../styles/sign-in-command.css";

/** The tool's sign-in command, ready to copy into a terminal (issue 170). Tokai never runs it. */
export default function SignInCommand(props: { source: ProviderSource }) {
  const { copied, copy } = createCopy();
  const item = () => SIGN_IN_COMMANDS[props.source];
  return (
    <div class="sign-in-cmd">
      <div class="sign-in-cmd__row">
        <code class="sign-in-cmd__code">{item().command}</code>
        <button
          type="button"
          class="sign-in-cmd__copy"
          aria-label={`Copy ${item().command}`}
          onClick={() => void copy("command", item().command)}
        >
          {copied("command") ? "Copied" : "Copy"}
        </button>
      </div>
      <p class="sign-in-cmd__after">{item().after}</p>
    </div>
  );
}
