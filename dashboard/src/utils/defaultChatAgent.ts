import { preferencesApi } from "../api/modules/preferences";
import type { OctopAgent } from "../context/AgentContext";

/** Fired after the account setting changes so open chat pages stay in sync. */
export const DEFAULT_CHAT_AGENT_CHANGED_EVENT =
  "octop:default-chat-agent-changed";

/**
 * The expert used by the sidebar's "new session" shortcut. Falls back to the
 * first available expert when the user has not picked one (or the saved
 * expert is no longer available).
 */
export function resolveDefaultChatAgent(
  agents: OctopAgent[],
  configuredId: string | null | undefined,
): OctopAgent | null {
  const configured = configuredId?.trim();
  if (configured) {
    const found = agents.find((agent) => agent.agent_id === configured);
    if (found) return found;
  }
  return agents[0] ?? null;
}

/** Persist the preference and notify mounted consumers in this tab. */
export async function saveDefaultChatAgent(agentId: string | null) {
  const prefs = await preferencesApi.patch({ default_chat_agent_id: agentId });
  const saved = prefs.default_chat_agent_id ?? null;
  window.dispatchEvent(
    new CustomEvent<string | null>(DEFAULT_CHAT_AGENT_CHANGED_EVENT, {
      detail: saved,
    }),
  );
  return saved;
}
