import type { QuoteDocumentData } from "./catalog";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ConversationState {
  phone: string;
  lead: Partial<QuoteDocumentData>;
  history: ChatTurn[];
  lastQuotedRef?: string;
  updatedAt: string;
}

const memoryStore = new Map<string, ConversationState>();
const TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export async function getConversationState(phone: string): Promise<ConversationState | null> {
  const key = `sricaptures:wa:${phone}`;
  const redis = getRedisConfig();

  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${redis.token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string | null };
        if (data.result) {
          return JSON.parse(data.result) as ConversationState;
        }
        return null;
      }
    } catch (err) {
      console.warn("Upstash Redis get failed, falling back to memory:", err);
    }
  }

  return memoryStore.get(key) || null;
}

export async function saveConversationState(state: ConversationState): Promise<void> {
  const key = `sricaptures:wa:${state.phone}`;
  state.updatedAt = new Date().toISOString();
  memoryStore.set(key, state);

  const redis = getRedisConfig();
  if (redis) {
    try {
      await fetch(`${redis.url}/set/${encodeURIComponent(key)}?EX=${TTL_SECONDS}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(state),
      });
    } catch (err) {
      console.warn("Upstash Redis set failed:", err);
    }
  }
}
