export interface User {
  id: number;
  displayName: string;
  subscriptionStatus: "active" | "inactive";
  joinedAt: number;
}

export interface Signal {
  id: string;
  pair: string;
  timeframe: string;
  direction: "BUY" | "SELL";
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  rationale: string;
  timestamp: number;
  status: "available" | "delivered" | "expired";
}

export interface SignalRequest {
  id: string;
  userId: number;
  timestamp: number;
  status: "pending" | "fulfilled" | "failed";
  signalId?: string;
}

class DomainStorage<T> {
  private store = new Map<string, T>();

  async get(key: string): Promise<T | undefined> {
    return this.store.get(key);
  }

  async set(key: string, value: T): Promise<void> {
    this.store.set(key, value);
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async getAll(): Promise<T[]> {
    return [...this.store.values()];
  }

  async has(key: string): Promise<boolean> {
    return this.store.has(key);
  }
}

export const userStorage = new DomainStorage<User>();
export const signalStorage = new DomainStorage<Signal>();
export const signalRequestStorage = new DomainStorage<SignalRequest>();

export async function getUser(userId: number): Promise<User | undefined> {
  return userStorage.get(`user:${userId}`);
}

export async function saveUser(user: User): Promise<void> {
  await userStorage.set(`user:${user.id}`, user);
}

export async function getSignal(signalId: string): Promise<Signal | undefined> {
  return signalStorage.get(`signal:${signalId}`);
}

export async function saveSignal(signal: Signal): Promise<void> {
  await signalStorage.set(`signal:${signal.id}`, signal);
}

export async function getAvailableSignals(): Promise<Signal[]> {
  const allSignals = await signalStorage.getAll();
  return allSignals.filter((s) => s.status === "available");
}

export async function getSignalRequest(requestId: string): Promise<SignalRequest | undefined> {
  return signalRequestStorage.get(`request:${requestId}`);
}

export async function saveSignalRequest(request: SignalRequest): Promise<void> {
  await signalRequestStorage.set(`request:${request.id}`, request);
}

export async function getPendingRequests(): Promise<SignalRequest[]> {
  const allRequests = await signalRequestStorage.getAll();
  return allRequests.filter((r) => r.status === "pending");
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
