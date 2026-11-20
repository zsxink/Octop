import type { OctopAgent } from "../context/AgentContext";
import { resolveDefaultChatAgent } from "./defaultChatAgent";

function agent(agentId: string, name: string): OctopAgent {
  return { agent_id: agentId, name } as unknown as OctopAgent;
}

describe("resolveDefaultChatAgent", () => {
  const agents = [agent("alpha", "Alpha"), agent("beta", "Beta")];

  it("uses the configured expert when it is still available", () => {
    expect(resolveDefaultChatAgent(agents, "beta")?.agent_id).toBe("beta");
  });

  it("falls back to the first available expert", () => {
    expect(resolveDefaultChatAgent(agents, null)?.agent_id).toBe("alpha");
    expect(resolveDefaultChatAgent(agents, "removed")?.agent_id).toBe("alpha");
  });

  it("returns null when no expert can chat", () => {
    expect(resolveDefaultChatAgent([], "beta")).toBeNull();
  });
});
