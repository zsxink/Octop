import { useCallback, useEffect, useMemo, useState } from "react";
import { Select } from "antd";
import { useTranslation } from "react-i18next";
import { message } from "@/utils/antdMessage";
import { preferencesApi } from "../api/modules/preferences";
import { selectEnabledExperts, useAgent } from "../context/AgentContext";
import { apiErrorMessage } from "../utils/apiError";
import {
  DEFAULT_CHAT_AGENT_CHANGED_EVENT,
  saveDefaultChatAgent,
} from "../utils/defaultChatAgent";

/** Account setting behind the chat sidebar's "new session" shortcut. */
export default function DefaultChatAgentPicker() {
  const { t } = useTranslation();
  const { agents, activeAgentId } = useAgent();
  const options = useMemo(
    () =>
      selectEnabledExperts(agents, activeAgentId ?? null, {
        pinActive: false,
      }).map((agent) => ({ value: agent.agent_id, label: agent.name })),
    [agents, activeAgentId],
  );
  const [value, setValue] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  // A saved expert may have been removed since it was selected.
  const selected = options.some((option) => option.value === value)
    ? value
    : undefined;

  useEffect(() => {
    let cancelled = false;
    void preferencesApi
      .get()
      .then((prefs) => {
        if (!cancelled) setValue(prefs.default_chat_agent_id ?? null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<string | null>).detail;
      setValue(detail ?? null);
    };
    window.addEventListener(DEFAULT_CHAT_AGENT_CHANGED_EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(DEFAULT_CHAT_AGENT_CHANGED_EVENT, onChange);
    };
  }, []);

  const handleChange = useCallback(
    async (next: string | null) => {
      const previous = value;
      setValue(next);
      try {
        await saveDefaultChatAgent(next);
        message.success(
          t("account.defaultChatAgentSaved", "默认会话专家已更新"),
        );
      } catch (err) {
        setValue(previous);
        message.error(
          apiErrorMessage(
            err,
            t("account.defaultChatAgentFailed", "保存默认会话专家失败"),
            t,
          ),
        );
      }
    },
    [t, value],
  );

  return (
    <Select
      allowClear
      loading={loading}
      value={selected}
      options={options}
      placeholder={t("account.defaultChatAgentAuto", "自动（第一个可用专家）")}
      onChange={(next) => void handleChange(next ?? null)}
      style={{ width: "100%" }}
    />
  );
}
