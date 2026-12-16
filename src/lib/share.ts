/**
 * What Analytics' Share Tokai copies (issue 148): the install page, a message for a chat, and a
 * prompt for a coding agent. Text only: nothing is sent or opened, and the link carries no
 * tracking. The install page picks the recipient's system, so nothing here names one. No
 * imports, so the unit check runs it in Node.
 */

export const INSTALL_URL = "https://rsaz.github.io/tokai/#install";

export type ShareItem = { key: string; label: string; hint: string; text: string };

export const SHARE_ITEMS: readonly ShareItem[] = [
  {
    key: "link",
    label: "Copy install link",
    hint: "The install page, where they pick their system.",
    text: INSTALL_URL,
  },
  {
    key: "message",
    label: "Copy message",
    hint: "A short note to paste into a chat.",
    text: `I use Tokai to keep an eye on how much of my AI coding plans I have left. If you'd like to try it: ${INSTALL_URL}`,
  },
  {
    key: "prompt",
    label: "Copy agent prompt",
    hint: "A prompt to paste into a coding agent, which installs Tokai for them.",
    text: `Help me install Tokai on this computer. Use the official instructions at ${INSTALL_URL} and choose the steps for my operating system. Show me each command before you run it.`,
  },
];
