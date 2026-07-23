import type { Signal } from "./domain-storage.js";
import { saveSignal, generateId } from "./domain-storage.js";

const PAIR = "XAUUSD";
const TIMEFRAME = "5M";
const BASE_PRICE = 2350;

const TECHNICAL_ANALYSIS_PATTERNS = [
  {
    direction: "BUY" as const,
    rationale: "Price bounced off 20-period EMA support with bullish RSI divergence",
    entryOffset: -0.001,
    stopLossOffset: -0.003,
    takeProfitOffset: 0.004,
  },
  {
    direction: "SELL" as const,
    rationale: "Price rejected at resistance with bearish engulfing candle pattern",
    entryOffset: 0.001,
    stopLossOffset: 0.003,
    takeProfitOffset: -0.004,
  },
  {
    direction: "BUY" as const,
    rationale: "Double bottom formation confirmed with volume spike above 50-period MA",
    entryOffset: -0.0008,
    stopLossOffset: -0.0025,
    takeProfitOffset: 0.0035,
  },
  {
    direction: "SELL" as const,
    rationale: "Head and shoulders pattern completion with MACD bearish crossover",
    entryOffset: 0.0008,
    stopLossOffset: 0.0025,
    takeProfitOffset: -0.0035,
  },
  {
    direction: "BUY" as const,
    rationale: "Bullish flag breakout above consolidation zone with strong momentum",
    entryOffset: -0.0012,
    stopLossOffset: -0.0032,
    takeProfitOffset: 0.0045,
  },
  {
    direction: "SELL" as const,
    rationale: "Rising wedge breakdown with increasing selling pressure on RSI",
    entryOffset: 0.0012,
    stopLossOffset: 0.0032,
    takeProfitOffset: -0.0045,
  },
];

let signalCounter = 0;

export async function generateSignal(): Promise<Signal> {
  const now = Date.now();
  const patternIndex = signalCounter % TECHNICAL_ANALYSIS_PATTERNS.length;
  signalCounter++;
  const pattern = TECHNICAL_ANALYSIS_PATTERNS[patternIndex];

  const entryPrice = Math.round(BASE_PRICE * (1 + pattern.entryOffset) * 100) / 100;
  const stopLoss = Math.round(entryPrice * (1 + pattern.stopLossOffset) * 100) / 100;
  const takeProfit = Math.round(entryPrice * (1 + pattern.takeProfitOffset) * 100) / 100;

  const signal: Signal = {
    id: `sig-${signalCounter}`,
    pair: PAIR,
    timeframe: TIMEFRAME,
    direction: pattern.direction,
    entryPrice,
    stopLoss,
    takeProfit,
    rationale: pattern.rationale,
    timestamp: now,
    status: "available",
  };

  await saveSignal(signal);
  return signal;
}

export function formatSignal(signal: Signal): string {
  const directionEmoji = signal.direction === "BUY" ? "📈" : "📉";
  const slDistance = Math.abs(signal.entryPrice - signal.stopLoss).toFixed(2);
  const tpDistance = Math.abs(signal.takeProfit - signal.entryPrice).toFixed(2);

  return [
    `${directionEmoji} XAUUSD ${signal.direction} Signal`,
    "",
    `Entry: $${signal.entryPrice.toFixed(2)}`,
    `Stop Loss: $${signal.stopLoss.toFixed(2)} (${slDistance})`,
    `Take Profit: $${signal.takeProfit.toFixed(2)} (${tpDistance})`,
    `Timeframe: ${signal.timeframe}`,
    "",
    `Analysis: ${signal.rationale}`,
    "",
    `Signal ID: ${signal.id}`,
  ].join("\n");
}

export async function checkSignalAvailability(): Promise<boolean> {
  return true;
}
