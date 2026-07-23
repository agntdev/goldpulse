import { Composer } from "grammy";

// SCAFFOLD — generated from the bot blueprint BEFORE the agent runs.
// Keep a LIVE registration (.command / .callbackQuery / …) so this feature is
// never an empty stub. Replace the reply body with real logic + copy; if you
// change the user-facing text, update tests/specs to match EXACTLY.
// Do NOT rewrite src/bot.ts — buildBot() already auto-loads this module.
// Menu: wire this into /start via registerMainMenuItem({ label: "Request Live Signal", data: "request_signal" }) if the toolkit exposes it.

const composer = new Composer();

composer.callbackQuery("request_signal", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("Submit a signal request and receive next available signal");
});

export default composer;
