import { useEffect, useMemo, useState } from "react";
import { preferencesApi } from "../api/modules/preferences";
import type { OctopAgent } from "../context/AgentContext";
import {
  DEFAULT_CHAT_AGENT_CHANGED_EVENT,
  resolveDefaultChatAgent,
} from "../utils/defaultChatAgent";

/**
 * Reads the user's default-chat-expert preference. `agents` should be the
 * already filtered, chat-ready list (the chat sidebar uses the same list).
 */
export function useDefaultChatAgent(agents: OctopAgent[]) {
  const [configuredId, setConfiguredId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void preferencesApi
      .get()
      .then((prefs) => {
        if (!cancelled) setConfiguredId(prefs.default_chat_agent_id ?? null);
      })
      .catch(() => undefined);

    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<string | null>).detail;
      setConfiguredId(detail ?? null);
    };
    window.addEventListener(DEFAULT_CHAT_AGENT_CHANGED_EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(DEFAULT_CHAT_AGENT_CHANGED_EVENT, onChange);
    };
  }, []);

  const agent = useMemo(
    () => resolveDefaultChatAgent(agents, configuredId),
    [agents, configuredId],
  );
  return { configuredId, agent };
}
