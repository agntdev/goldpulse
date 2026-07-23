import { Composer } from "grammy";
import type { Ctx } from "../bot.js";
import { mainMenuKeyboard, registerMainMenuItem } from "../toolkit/index.js";
import { getUser, saveUser } from "../domain-storage.js";

registerMainMenuItem({ label: "📈 Request Live Signal", data: "request_signal", order: 10 });

const composer = new Composer<Ctx>();

const WELCOME = "👋 Welcome to XAUUSD Scalping Signals.\n\nGet instant trend-following signals for gold scalping on the 5-minute timeframe.";

composer.command("start", async (ctx) => {
  const userId = ctx.from?.id;
  if (userId && ctx.from) {
    const existingUser = await getUser(userId);
    if (!existingUser) {
      await saveUser({
        id: userId,
        displayName: ctx.from.first_name || ctx.from.username || "Trader",
        subscriptionStatus: "active",
        joinedAt: Date.now(),
      });
    }
  }
  await ctx.reply(WELCOME, { reply_markup: mainMenuKeyboard() });
});

composer.callbackQuery("menu:main", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.editMessageText(WELCOME, { reply_markup: mainMenuKeyboard() });
});

export default composer;
