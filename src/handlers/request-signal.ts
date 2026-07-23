import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { inlineButton, inlineKeyboard } from "../toolkit/index.js";
import {
  saveUser,
  saveSignalRequest,
  generateId,
} from "../domain-storage.js";
import { generateSignal, formatSignal } from "../signal-generator.js";

const composer = new Composer<Ctx>();

const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;

async function notifyAdmin(ctx: Ctx, error: string, userId: number): Promise<void> {
  if (!ADMIN_CHAT_ID) return;
  try {
    const adminMessage = [
      "⚠️ Signal Generation Failure",
      "",
      `User: ${userId}`,
      `Error: ${error}`,
      `Time: ${new Date().toISOString()}`,
    ].join("\n");
    await ctx.api.sendMessage(ADMIN_CHAT_ID, adminMessage);
  } catch {
    console.error("Failed to notify admin");
  }
}

composer.callbackQuery("request_signal", async (ctx) => {
  await ctx.answerCallbackQuery();

  const userId = ctx.from?.id;
  if (!userId) {
    await ctx.reply("Unable to process request. Please try again.", {
      reply_markup: inlineKeyboard([[inlineButton("⬅️ Back to menu", "menu:main")]]),
    });
    return;
  }

  await saveUser({
    id: userId,
    displayName: ctx.from.first_name || ctx.from.username || "Trader",
    subscriptionStatus: "active",
    joinedAt: Date.now(),
  });

  const requestId = generateId();
  await saveSignalRequest({
    id: requestId,
    userId,
    timestamp: Date.now(),
    status: "pending",
  });

  try {
    const signal = await generateSignal();

    await saveSignalRequest({
      id: requestId,
      userId,
      timestamp: Date.now(),
      status: "fulfilled",
      signalId: signal.id,
    });

    const signalText = formatSignal(signal);
    await ctx.reply(signalText, {
      reply_markup: inlineKeyboard([
        [inlineButton("📈 Request Live Signal", "request_signal")],
        [inlineButton("⬅️ Back to menu", "menu:main")],
      ]),
    });
  } catch (error) {
    await saveSignalRequest({
      id: requestId,
      userId,
      timestamp: Date.now(),
      status: "failed",
    });

    await notifyAdmin(ctx, error instanceof Error ? error.message : "Unknown error", userId);

    await ctx.reply(
      "Couldn't generate signal right now. Try again in a moment.",
      {
        reply_markup: inlineKeyboard([
          [inlineButton("🔄 Try Again", "request_signal")],
          [inlineButton("⬅️ Back to menu", "menu:main")],
        ]),
      },
    );
  }
});

export default composer;
