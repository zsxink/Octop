import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { ChatNavNewSessionButton } from "./ChatNavScopeTabs";

describe("ChatNavNewSessionButton", () => {
  it("starts a chat with the default expert", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<ChatNavNewSessionButton onClick={onClick} />);

    await user.click(screen.getByRole("button", { name: "新建会话" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
